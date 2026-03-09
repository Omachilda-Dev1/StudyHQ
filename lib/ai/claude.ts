import Anthropic from '@anthropic-ai/sdk'
import OpenAI from 'openai'

// Initialize AI clients (only if API keys are provided)
const anthropic = process.env.ANTHROPIC_API_KEY 
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null

// Groq (uses OpenAI SDK with custom base URL)
const groq = process.env.GROQ_API_KEY
  ? new OpenAI({ 
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1'
    })
  : null

// Google Gemini (uses OpenAI SDK with custom base URL)
const gemini = process.env.GEMINI_API_KEY
  ? new OpenAI({
      apiKey: process.env.GEMINI_API_KEY,
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/'
    })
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
 * Tries providers in order: Groq (fastest/free) → Gemini (free) → OpenAI (cheap) → Claude (fallback)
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
  // Try Groq first (FASTEST and FREE!)
  if (groq) {
    try {
      const response = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile', // Fast and smart!
        messages: [
          ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
          ...messages.map(msg => ({ role: msg.role, content: msg.content })),
        ],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2000,
      })

      return {
        content: response.choices[0]?.message?.content || '',
        usage: {
          input_tokens: response.usage?.prompt_tokens || 0,
          output_tokens: response.usage?.completion_tokens || 0,
        },
      }
    } catch (error) {
      console.error('Groq API error:', error)
      // Fall through to next provider
    }
  }

  // Try Gemini (FREE and good!)
  if (gemini) {
    try {
      const response = await gemini.chat.completions.create({
        model: 'gemini-1.5-flash', // Fast and free!
        messages: [
          ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
          ...messages.map(msg => ({ role: msg.role, content: msg.content })),
        ],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2000,
      })

      return {
        content: response.choices[0]?.message?.content || '',
        usage: {
          input_tokens: response.usage?.prompt_tokens || 0,
          output_tokens: response.usage?.completion_tokens || 0,
        },
      }
    } catch (error) {
      console.error('Gemini API error:', error)
      // Fall through to next provider
    }
  }

  // Try OpenAI (cheap and reliable)
  if (openai) {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini', // Cheap and fast!
        messages: [
          ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
          ...messages.map(msg => ({ role: msg.role, content: msg.content })),
        ],
        temperature: options?.temperature || 0.7,
        max_tokens: options?.maxTokens || 2000,
      })

      return {
        content: response.choices[0]?.message?.content || '',
        usage: {
          input_tokens: response.usage?.prompt_tokens || 0,
          output_tokens: response.usage?.completion_tokens || 0,
        },
      }
    } catch (error) {
      console.error('OpenAI API error:', error)
      // Fall through to Anthropic if available
    }
  }

  // Fallback to Anthropic if configured
  if (anthropic) {
    try {
      const response = await anthropic.messages.create({
        model: options?.model || 'claude-sonnet-4-20250514',
        max_tokens: options?.maxTokens || 4096,
        temperature: options?.temperature || 1,
        system: options?.systemPrompt,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      })

      const textContent = response.content.find(block => block.type === 'text')
      
      return {
        content: textContent?.type === 'text' ? textContent.text : '',
        usage: {
          input_tokens: response.usage.input_tokens,
          output_tokens: response.usage.output_tokens,
        },
      }
    } catch (error) {
      console.error('Claude API error:', error)
      throw new Error('Failed to get response from Claude')
    }
  }

  throw new Error('No AI provider configured. Please add GROQ_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY to .env.local')
}

/**
 * Stream a response from Claude (for chat interface)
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
  try {
    const stream = await anthropic.messages.stream({
      model: options?.model || 'claude-sonnet-4-20250514',
      max_tokens: options?.maxTokens || 4096,
      temperature: options?.temperature || 1,
      system: options?.systemPrompt,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
    })

    for await (const chunk of stream) {
      if (
        chunk.type === 'content_block_delta' &&
        chunk.delta.type === 'text_delta'
      ) {
        yield chunk.delta.text
      }
    }
  } catch (error) {
    console.error('Claude streaming error:', error)
    throw new Error('Failed to stream response from Claude')
  }
}

/**
 * Parse JSON response from Claude with error handling
 */
export function parseClaudeJSON<T>(content: string): T {
  try {
    // Remove markdown code blocks if present
    const cleaned = content
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim()
    
    return JSON.parse(cleaned) as T
  } catch (error) {
    console.error('Failed to parse Claude JSON:', error)
    console.error('Content:', content)
    throw new Error('Invalid JSON response from Claude')
  }
}
