import OpenAI from 'openai'
import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize FREE AI clients only (Groq and Gemini)
// Groq (uses OpenAI SDK with custom base URL)
const groq = process.env.GROQ_API_KEY
  ? new OpenAI({ 
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
      dangerouslyAllowBrowser: false,
    })
  : null

// Google Gemini (native SDK)
const geminiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null

export interface ClaudeMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ClaudeResponse {
  content: string
  usage: {
    input_tokens: number
    output_tokens: number
  }
}

/**
 * Send a message to AI and get a response
 * Uses FREE providers only: Groq (fastest) → Gemini (backup)
 */
export async function sendClaudeMessage(
  messages: ClaudeMessage[],
  options?: {
    model?: string
    maxTokens?: number
    temperature?: number
    systemPrompt?: string
  }
): Promise<ClaudeResponse> {
  console.log('sendClaudeMessage called with', messages.length, 'messages')
  
  // Try Groq first (FASTEST and FREE!)
  if (groq) {
    try {
      console.log('Trying Groq API...')
      const response = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
          ...messages.map(msg => ({ role: msg.role, content: msg.content })),
        ],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 4096, // Increased for longer responses
      })

      console.log('Groq API success!')
      return {
        content: response.choices[0]?.message?.content || '',
        usage: {
          input_tokens: response.usage?.prompt_tokens || 0,
          output_tokens: response.usage?.completion_tokens || 0,
        },
      }
    } catch (error: any) {
      console.error('Groq API error:', error.message)
      console.error('Groq error details:', error)
      // Fall through to Gemini
    }
  } else {
    console.log('Groq not configured, skipping...')
  }

  // Try Gemini (FREE backup)
  if (geminiClient) {
    try {
      console.log('Trying Gemini API...')
      const model = geminiClient.getGenerativeModel({ model: 'gemini-1.5-flash' })
      
      // Combine system prompt and messages
      const fullPrompt = [
        options?.systemPrompt || '',
        ...messages.map(m => `${m.role}: ${m.content}`)
      ].filter(Boolean).join('\n\n')
      
      const result = await model.generateContent(fullPrompt)
      const response = await result.response
      const text = response.text()
      
      console.log('Gemini API success!')
      return {
        content: text,
        usage: {
          input_tokens: 0,
          output_tokens: 0,
        },
      }
    } catch (error: any) {
      console.error('Gemini API error:', error.message)
      console.error('Gemini error details:', error)
      throw new Error(`Failed to get response from Gemini: ${error.message}`)
    }
  } else {
    console.log('Gemini not configured, skipping...')
  }

  throw new Error('No FREE AI provider configured. Please add GROQ_API_KEY or GEMINI_API_KEY to .env.local')
}

/**
 * Stream a response from AI (currently not supported for Groq/Gemini)
 */
export async function* streamClaudeMessage(
  messages: ClaudeMessage[],
  options?: {
    model?: string
    maxTokens?: number
    temperature?: number
    systemPrompt?: string
  }
): AsyncGenerator<string, void, unknown> {
  // Streaming not implemented for free providers
  // Fall back to regular message and yield all at once
  const response = await sendClaudeMessage(messages, options)
  yield response.content
}

/**
 * Parse JSON response from AI with error handling
 */
export function parseClaudeJSON<T>(content: string): T {
  try {
    // Remove markdown code blocks if present
    let cleaned = content
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    
    // Fix common JSON issues from AI
    // Remove trailing commas before closing brackets
    cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1')
    
    // Try to fix incomplete JSON by finding the last complete object
    if (!cleaned.endsWith(']')) {
      const lastCompleteIndex = cleaned.lastIndexOf('},')
      if (lastCompleteIndex > 0) {
        cleaned = cleaned.substring(0, lastCompleteIndex + 1) + ']'
      }
    }
    
    return JSON.parse(cleaned) as T
  } catch (error) {
    console.error('Failed to parse AI JSON:', error)
    console.error('Content:', content.substring(0, 500) + '...')
    throw new Error('Invalid JSON response from AI')
  }
}
