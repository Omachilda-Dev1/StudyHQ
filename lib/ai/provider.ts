import 'server-only'
import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { serverEnv } from '@/lib/env'
import { logger } from '@/lib/logger'

/**
 * Thin, provider-agnostic wrapper around the configured LLMs.
 * Order: Groq (fast, generous free tier) → Google Gemini.
 */

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface CompletionOptions {
  system: string
  messages: ChatMessage[]
  maxTokens?: number
  temperature?: number
  /** Ask the provider for a single JSON object. */
  json?: boolean
  timeoutMs?: number
}

export class AiUnavailableError extends Error {
  constructor(message = 'The AI service is not available right now.') {
    super(message)
    this.name = 'AiUnavailableError'
  }
}

let groqClient: OpenAI | null | undefined
let geminiClient: GoogleGenerativeAI | null | undefined

function groq() {
  if (groqClient === undefined) {
    const key = serverEnv().GROQ_API_KEY
    groqClient = key ? new OpenAI({ apiKey: key, baseURL: 'https://api.groq.com/openai/v1', maxRetries: 1 }) : null
  }
  return groqClient
}

function gemini() {
  if (geminiClient === undefined) {
    const key = serverEnv().GEMINI_API_KEY
    geminiClient = key ? new GoogleGenerativeAI(key) : null
  }
  return geminiClient
}

export function isAiConfigured() {
  return Boolean(groq() || gemini())
}

function toGeminiContents(messages: ChatMessage[]) {
  return messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))
}

export async function complete(opts: CompletionOptions): Promise<string> {
  const { system, messages, maxTokens = 2048, temperature = 0.7, json = false, timeoutMs = 45_000 } = opts
  const env = serverEnv()
  const errors: string[] = []

  const g = groq()
  if (g) {
    try {
      const res = await g.chat.completions.create(
        {
          model: env.GROQ_MODEL,
          messages: [{ role: 'system', content: system }, ...messages],
          max_tokens: maxTokens,
          temperature,
          ...(json ? { response_format: { type: 'json_object' as const } } : {}),
        },
        { timeout: timeoutMs },
      )
      const text = res.choices[0]?.message?.content
      if (text) return text
      errors.push('groq: empty response')
    } catch (err) {
      errors.push(`groq: ${(err as Error).message}`)
      logger.warn('ai.groq_failed', { error: (err as Error).message })
    }
  }

  const gm = gemini()
  if (gm) {
    try {
      const model = gm.getGenerativeModel({
        model: env.GEMINI_MODEL,
        systemInstruction: system,
        generationConfig: {
          maxOutputTokens: maxTokens,
          temperature,
          ...(json ? { responseMimeType: 'application/json' } : {}),
        },
      })
      const res = await model.generateContent({ contents: toGeminiContents(messages) }, { timeout: timeoutMs })
      const text = res.response.text()
      if (text) return text
      errors.push('gemini: empty response')
    } catch (err) {
      errors.push(`gemini: ${(err as Error).message}`)
      logger.warn('ai.gemini_failed', { error: (err as Error).message })
    }
  }

  if (!g && !gm) throw new AiUnavailableError('No AI provider is configured (set GROQ_API_KEY or GEMINI_API_KEY).')
  throw new AiUnavailableError(`All AI providers failed: ${errors.join('; ')}`)
}

/** Streams plain text. Falls back across providers only before the first token is sent. */
export async function* stream(opts: CompletionOptions): AsyncGenerator<string> {
  const { system, messages, maxTokens = 1500, temperature = 0.6, timeoutMs = 60_000 } = opts
  const env = serverEnv()

  const g = groq()
  if (g) {
    let started = false
    try {
      const res = await g.chat.completions.create(
        {
          model: env.GROQ_MODEL,
          messages: [{ role: 'system', content: system }, ...messages],
          max_tokens: maxTokens,
          temperature,
          stream: true,
        },
        { timeout: timeoutMs },
      )
      for await (const chunk of res) {
        const delta = chunk.choices[0]?.delta?.content
        if (delta) {
          started = true
          yield delta
        }
      }
      if (started) return
    } catch (err) {
      logger.warn('ai.groq_stream_failed', { error: (err as Error).message })
      if (started) throw err
    }
  }

  const gm = gemini()
  if (gm) {
    const model = gm.getGenerativeModel({
      model: env.GEMINI_MODEL,
      systemInstruction: system,
      generationConfig: { maxOutputTokens: maxTokens, temperature },
    })
    const res = await model.generateContentStream({ contents: toGeminiContents(messages) }, { timeout: timeoutMs })
    for await (const chunk of res.stream) {
      const text = chunk.text()
      if (text) yield text
    }
    return
  }

  throw new AiUnavailableError()
}
