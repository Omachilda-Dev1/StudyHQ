import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getSession } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/**
 * POST /api/sessions/create
 * Create and complete a test session with results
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
      exam_type,
      difficulty,
      question_count,
      correct_count,
      score,
      time_taken,
      answers,
    } = body

    if (!subject || !question_count || correct_count === undefined || score === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const supabase = createServerSupabaseClient()

    // Create completed test session
    const { data: testSession, error } = await supabase
      .from('test_sessions')
      .insert({
        user_id: session.user.id,
        subject,
        exam_board: exam_type || 'Practice',
        difficulty: difficulty || 'medium',
        question_count,
        correct_count,
        score_percentage: score,
        time_taken_seconds: time_taken || 0,
        completed_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) throw error

    // Insert answers if provided
    if (answers && Array.isArray(answers) && answers.length > 0) {
      const answerRecords = answers.map((answer: any) => ({
        session_id: testSession.id,
        question_text: answer.questionText,
        options: answer.options,
        user_answer: answer.userAnswer,
        correct_answer: answer.correctAnswer,
        is_correct: answer.userAnswer === answer.correctAnswer,
        topic: answer.topic || 'General',
        difficulty: answer.difficulty || difficulty || 'medium',
        explanation: answer.explanation || '',
      }))

      const { error: answersError } = await supabase
        .from('test_answers')
        .insert(answerRecords)

      if (answersError) {
        console.error('Failed to insert answers:', answersError)
      }
    }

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
