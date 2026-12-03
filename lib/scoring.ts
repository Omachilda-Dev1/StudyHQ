/**
 * Pure scoring helpers shared by the server and UI. Covered by unit tests.
 */

import type { QuestionDifficulty } from '@/lib/supabase/types'

export interface GradableQuestion {
  topic: string
  difficulty: QuestionDifficulty
  user_answer: string | null
  correct_answer: string
}

export interface TopicStat {
  topic: string
  correct: number
  total: number
  percentage: number
}

const DIFFICULTY_XP: Record<QuestionDifficulty, number> = { easy: 10, medium: 15, hard: 20 }

export function scorePercentage(correct: number, total: number): number {
  if (total <= 0) return 0
  return Math.round((correct / total) * 1000) / 10
}

/**
 * XP rewards correct answers weighted by difficulty, plus a completion bonus.
 * Unanswered questions earn nothing, so racing through a test doesn't pay.
 */
export function calculateXp(questions: GradableQuestion[]): number {
  if (questions.length === 0) return 0
  const answered = questions.filter((q) => q.user_answer !== null).length
  const fromCorrect = questions
    .filter((q) => q.user_answer !== null && q.user_answer === q.correct_answer)
    .reduce((sum, q) => sum + (DIFFICULTY_XP[q.difficulty] ?? 10), 0)
  const completionBonus = answered === questions.length ? 20 : 0
  return fromCorrect + completionBonus
}

export function topicBreakdown(questions: GradableQuestion[]): TopicStat[] {
  const map = new Map<string, { correct: number; total: number }>()
  for (const q of questions) {
    const topic = q.topic?.trim() || 'General'
    const stat = map.get(topic) ?? { correct: 0, total: 0 }
    stat.total += 1
    if (q.user_answer !== null && q.user_answer === q.correct_answer) stat.correct += 1
    map.set(topic, stat)
  }
  return [...map.entries()]
    .map(([topic, s]) => ({ topic, ...s, percentage: Math.round((s.correct / s.total) * 100) }))
    .sort((a, b) => a.percentage - b.percentage || b.total - a.total || a.topic.localeCompare(b.topic))
}

export interface Grade {
  letter: string
  label: string
  tone: 'success' | 'good' | 'warning' | 'danger'
}

/** WAEC-style grading bands. */
export function gradeFor(percentage: number): Grade {
  if (percentage >= 75) return { letter: 'A1', label: 'Excellent', tone: 'success' }
  if (percentage >= 70) return { letter: 'B2', label: 'Very good', tone: 'good' }
  if (percentage >= 65) return { letter: 'B3', label: 'Good', tone: 'good' }
  if (percentage >= 50) return { letter: 'C4–C6', label: 'Credit', tone: 'warning' }
  if (percentage >= 40) return { letter: 'D7–E8', label: 'Pass', tone: 'warning' }
  return { letter: 'F9', label: 'Needs work', tone: 'danger' }
}

/** Today's date in Lagos as YYYY-MM-DD (streaks follow Nigerian days, not UTC). */
export function lagosDate(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}

/**
 * The stored streak only changes when a test is finished. When showing it,
 * a streak whose last activity was before yesterday has lapsed.
 */
export function effectiveStreak(streak: number, lastActiveDate: string | null, now: Date = new Date()): number {
  if (!lastActiveDate || streak <= 0) return 0
  const today = Date.parse(`${lagosDate(now)}T00:00:00Z`)
  const last = Date.parse(`${lastActiveDate}T00:00:00Z`)
  const days = Math.round((today - last) / 86_400_000)
  return days <= 1 ? streak : 0
}

export function formatDuration(totalSeconds: number | null | undefined): string {
  if (totalSeconds == null || !Number.isFinite(totalSeconds)) return '—'
  const s = Math.max(0, Math.round(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}h ${m}m`
  if (m > 0) return `${m}m ${sec.toString().padStart(2, '0')}s`
  return `${sec}s`
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  return `${m}:${(s % 60).toString().padStart(2, '0')}`
}
