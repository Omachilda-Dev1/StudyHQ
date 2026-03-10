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
    return NextResponse.json(
      { error: 'Failed to get AI response. Please try again.' },
      { status: 500 }
    )
  }
}
