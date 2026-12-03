import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import { topicBreakdown, type TopicStat } from '@/lib/scoring'
import type { TestQuestionRow, TestSession } from '@/lib/supabase/types'

export interface SubjectStat {
  subject: string
  tests: number
  avgScore: number
}

export interface StudentStats {
  totalTests: number
  avgScore: number | null
  bestScore: number | null
  questionsAnswered: number
  recent: TestSession[]
  trend: { date: string; score: number; subject: string }[]
  subjects: SubjectStat[]
  weakTopics: (TopicStat & { subject: string })[]
  lastActiveAt: string | null
  inProgress: TestSession | null
}

/**
 * Aggregates a student's completed tests. Works with either the student's own
 * client (RLS) or the admin client (parent dashboard, after a link check).
 */
export async function getStudentStats(supabase: SupabaseClient, userId: string): Promise<StudentStats> {
  const [{ data: completedRows }, { data: openRows }] = await Promise.all([
    supabase
      .from('test_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'completed')
      .order('completed_at', { ascending: false })
      .limit(200),
    supabase
      .from('test_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'in_progress')
      .is('room_id', null)
      .order('started_at', { ascending: false })
      .limit(1),
  ])

  const completed = (completedRows ?? []) as TestSession[]
  const scores = completed.map((s) => Number(s.score_percentage ?? 0))

  const bySubject = new Map<string, { total: number; n: number }>()
  for (const s of completed) {
    const agg = bySubject.get(s.subject) ?? { total: 0, n: 0 }
    agg.total += Number(s.score_percentage ?? 0)
    agg.n += 1
    bySubject.set(s.subject, agg)
  }

  // Weak topics come from the 20 most recent tests.
  const recentIds = completed.slice(0, 20).map((s) => s.id)
  let weakTopics: StudentStats['weakTopics'] = []
  if (recentIds.length) {
    const { data: qRows } = await supabase
      .from('test_questions')
      .select('session_id, topic, difficulty, user_answer, correct_answer')
      .in('session_id', recentIds)
    const subjectOf = new Map(completed.map((s) => [s.id, s.subject]))
    const grouped = new Map<
      string,
      Pick<TestQuestionRow, 'topic' | 'difficulty' | 'user_answer' | 'correct_answer'>[]
    >()
    for (const q of (qRows ?? []) as TestQuestionRow[]) {
      const subject = subjectOf.get(q.session_id) ?? ''
      const list = grouped.get(subject) ?? []
      list.push(q)
      grouped.set(subject, list)
    }
    weakTopics = [...grouped.entries()]
      .flatMap(([subject, qs]) => topicBreakdown(qs).map((t) => ({ ...t, subject })))
      .filter((t) => t.total >= 2 && t.percentage < 70)
      .sort((a, b) => a.percentage - b.percentage || b.total - a.total)
      .slice(0, 5)
  }

  return {
    totalTests: completed.length,
    avgScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null,
    bestScore: scores.length ? Math.max(...scores) : null,
    questionsAnswered: completed.reduce((sum, s) => sum + s.answered_count, 0),
    recent: completed.slice(0, 8),
    trend: completed
      .slice(0, 20)
      .reverse()
      .map((s) => ({ date: s.completed_at!, score: Number(s.score_percentage ?? 0), subject: s.subject })),
    subjects: [...bySubject.entries()]
      .map(([subject, a]) => ({ subject, tests: a.n, avgScore: Math.round((a.total / a.n) * 10) / 10 }))
      .sort((a, b) => b.tests - a.tests),
    weakTopics,
    lastActiveAt: completed[0]?.completed_at ?? null,
    inProgress: ((openRows ?? [])[0] as TestSession | undefined) ?? null,
  }
}
