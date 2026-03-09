import { NextRequest, NextResponse } from 'next/server'
import { explainQuestion } from '@/lib/ai/question-generator'
import { getSession, getUserProfile } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/questions/explain
 * Get AI explanation for a question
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

    // Get user profile for level context
    const profile = await getUserProfile()
    if (!profile) {
      return NextResponse.json(
        { error: 'Profile not found' },
        { status: 404 }
      )
    }

    // Parse request body
    const body = await request.json()
    const { question, correctAnswer } = body

    if (!question || !correctAnswer) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate explanation
    const explanation = await explainQuestion(
      question,
      correctAnswer,
      profile.level || 'secondary school'
    )

    return NextResponse.json({
      success: true,
      explanation,
    })
  } catch (error) {
    console.error('Explanation API error:', error)
    return NextResponse.json(
      { error: 'Failed to generate explanation' },
      { status: 500 }
    )
  }
}
