import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getSession } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/sessions/create
 * Create a new test session
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      subject,
      examBoard,
      level,
      questionCount,
      difficulty,
      sessionType = 'practice',
    } = body

    if (!subject || !examBoard || !level || !questionCount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const supabase = createServerSupabaseClient()

    // Create test session
    const { data: testSession, error } = await supabase
      .from('test_sessions')
      .insert({
        user_id: session.user.id,
        subject,
        exam_board: examBoard,
        level,
        question_count: questionCount,
        correct_count: 0,
        score_percentage: 0,
        difficulty,
        session_type: sessionType,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      session: testSession,
    })
  } catch (error) {
    console.error('Session creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    )
  }
}
