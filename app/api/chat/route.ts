import { NextRequest, NextResponse } from 'next/server'
import { sendClaudeMessage } from '@/lib/ai/claude'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/chat
 * Simple AI chat endpoint for dashboard
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { question } = body

    if (!question || !question.trim()) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      )
    }

    // Check if API keys are configured
    const groqKey = process.env.GROQ_API_KEY
    const geminiKey = process.env.GOOGLE_API_KEY
    
    if (!groqKey && !geminiKey) {
      return NextResponse.json(
        { error: 'AI service is not configured. Please contact support.' },
        { status: 503 }
      )
    }

    // Get AI response
    const response = await sendClaudeMessage(
      [{ role: 'user', content: question }],
      {
        systemPrompt: `You are a helpful AI tutor for Nigerian students preparing for exams (JAMB, WAEC, NECO). 
Provide clear, concise, and educational answers. Keep responses under 200 words.
Be encouraging and supportive in your tone.`,
        temperature: 0.7,
        maxTokens: 500,
      }
    )

    return NextResponse.json({
      success: true,
      answer: response.content,
    })
  } catch (error) {
    console.error('Chat API error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      { error: `Failed to get AI response: ${errorMessage}` },
      { status: 500 }
    )
  }
}
