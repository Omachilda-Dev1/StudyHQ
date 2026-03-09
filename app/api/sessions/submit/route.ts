import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getSession } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

interface SubmittedAnswer {
  questionText: string
  options: string[]
  userAnswer: string | null
  correctAnswer: string
  topic: string
  difficulty: string
  explanation: string
  timeSpentSeconds?: number
}

/**
 * POST /api/sessions/submit
 * Submit test answers and calculate score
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
    const { sessionId, answers, timeTakenSeconds } = body as {
      sessionId: string
      answers: SubmittedAnswer[]
      timeTakenSeconds: number
    }

    if (!sessionId || !answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const supabase = createServerSupabaseClient()

    // Verify session belongs to user
    const { data: testSession, error: sessionError } = await supabase
      .from('test_sessions')
      .select('*')
      .eq('id', sessionId)
      .eq('user_id', session.user.id)
      .single()

    if (sessionError || !testSession) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      )
    }

    // Calculate score
    const correctCount = answers.filter(
      a => a.userAnswer === a.correctAnswer
    ).length
    const scorePercentage = (correctCount / answers.length) * 100

    // Update test session
    const { error: updateError } = await supabase
      .from('test_sessions')
      .update({
        correct_count: correctCount,
        score_percentage: scorePercentage,
        time_taken_seconds: timeTakenSeconds,
        completed_at: new Date().toISOString(),
      })
      .eq('id', sessionId)

    if (updateError) throw updateError

    // Insert answers
    const answerRecords = answers.map(answer => ({
      session_id: sessionId,
      question_text: answer.questionText,
      options: answer.options,
      user_answer: answer.userAnswer,
      correct_answer: answer.correctAnswer,
      is_correct: answer.userAnswer === answer.correctAnswer,
      topic: answer.topic,
      difficulty: answer.difficulty,
      explanation: answer.explanation,
      time_spent_seconds: answer.timeSpentSeconds || 0,
    }))

    const { error: answersError } = await supabase
      .from('test_answers')
      .insert(answerRecords)

    if (answersError) throw answersError

    // Calculate topic strengths
    const topicStats = calculateTopicStats(answers)

    // Update user XP and streak (simplified for now)
    const xpEarned = Math.floor(scorePercentage * 2) // 2 XP per percentage point
    await updateUserProgress(session.user.id, xpEarned, supabase)

    return NextResponse.json({
      success: true,
      results: {
        sessionId,
        correctCount,
        totalQuestions: answers.length,
        scorePercentage: Math.round(scorePercentage * 100) / 100,
        timeTakenSeconds,
        topicStats,
        xpEarned,
      },
    })
  } catch (error) {
    console.error('Session submission error:', error)
    return NextResponse.json(
      { error: 'Failed to submit session' },
      { status: 500 }
    )
  }
}

/**
 * Calculate performance by topic
 */
function calculateTopicStats(answers: SubmittedAnswer[]) {
  const topicMap = new Map<string, { correct: number; total: number }>()

  answers.forEach(answer => {
    const topic = answer.topic
    const stats = topicMap.get(topic) || { correct: 0, total: 0 }
    
    stats.total++
    if (answer.userAnswer === answer.correctAnswer) {
      stats.correct++
    }
    
    topicMap.set(topic, stats)
  })

  return Array.from(topicMap.entries()).map(([topic, stats]) => ({
    topic,
    correct: stats.correct,
    total: stats.total,
    percentage: Math.round((stats.correct / stats.total) * 100),
  }))
}

/**
 * Update user progress (XP and streak)
 */
async function updateUserProgress(
  userId: string,
  xpEarned: number,
  supabase: any
) {
  try {
    // Get current profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('total_xp, daily_streak, updated_at')
      .eq('id', userId)
      .single()

    if (!profile) return

    // Check if streak should continue (last activity within 24 hours)
    const lastActivity = new Date(profile.updated_at)
    const now = new Date()
    const hoursSinceLastActivity = (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60)
    
    let newStreak = profile.daily_streak
    if (hoursSinceLastActivity > 48) {
      // Streak broken
      newStreak = 1
    } else if (hoursSinceLastActivity > 24) {
      // New day, increment streak
      newStreak = profile.daily_streak + 1
    }

    // Update profile
    await supabase
      .from('profiles')
      .update({
        total_xp: (profile.total_xp || 0) + xpEarned,
        daily_streak: newStreak,
        updated_at: now.toISOString(),
      })
      .eq('id', userId)
  } catch (error) {
    console.error('Progress update error:', error)
    // Don't throw - progress update failure shouldn't break submission
  }
}
