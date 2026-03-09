import { NextRequest, NextResponse } from 'next/server'
import { generateQuestions } from '@/lib/ai/question-generator'
import { getSession } from '@/lib/supabase/server'
import { QuestionGenerationParams } from '@/lib/ai/prompts'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/questions/generate
 * Generate exam questions using AI
 */
export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { subject, level, examBoard, topic, difficulty, count } = body

    // Validate required fields
    if (!subject || !level || !examBoard || !difficulty || !count) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate count
    if (count < 1 || count > 50) {
      return NextResponse.json(
        { error: 'Question count must be between 1 and 50' },
        { status: 400 }
      )
    }

    // TODO: Check user subscription and rate limits
    // For now, free users limited to 10 questions
    const maxQuestions = 10 // This should come from user's subscription
    if (count > maxQuestions) {
      return NextResponse.json(
        { 
          error: `Free users are limited to ${maxQuestions} questions. Upgrade to generate more.`,
          upgradeRequired: true 
        },
        { status: 403 }
      )
    }

    // Generate questions
    const params: QuestionGenerationParams = {
      subject,
      level,
      examBoard,
      topic,
      difficulty,
      count,
    }

    const result = await generateQuestions(params)

    return NextResponse.json({
      success: true,
      questions: result.questions,
      cached: result.cached,
      tokensUsed: result.tokensUsed,
    })
  } catch (error) {
    console.error('Question generation API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate questions' },
      { status: 500 }
    )
  }
}
