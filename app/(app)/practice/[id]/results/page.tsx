import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { Clock, RotateCcw, Sparkles, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Panel } from '@/components/app/ui'
import { requireUser } from '@/lib/supabase/server'
import { getClientSession } from '@/lib/sessions'
import { createAdminClient } from '@/lib/supabase/admin'
import { ApiError } from '@/lib/api'
import { examBoardLabel, subjectLabel } from '@/lib/constants/exams'
import { formatDuration, gradeFor, topicBreakdown } from '@/lib/scoring'
import { cn } from '@/lib/utils'
import { ReviewList } from './ReviewList'

export const metadata: Metadata = { title: 'Results' }

const TONE = {
  success: 'text-success',
  good: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
} as const

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) notFound()
  const user = await requireUser(`/practice/${id}/results`)

  let session
  try {
    session = await getClientSession(user.id, id)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound()
    throw err
  }
  if (session.status !== 'completed') redirect(`/practice/${id}`)

  const { data: row } = await createAdminClient()
    .from('test_sessions')
    .select('score_percentage, correct_count, time_taken_seconds, xp_earned, answered_count')
    .eq('id', id)
    .single()

  const score = Number(row?.score_percentage ?? 0)
  const grade = gradeFor(score)
  const topics = topicBreakdown(
    session.questions.map((q) => ({
      topic: q.topic,
      difficulty: q.difficulty as 'easy' | 'medium' | 'hard',
      user_answer: q.userAnswer,
      correct_answer: q.correctAnswer ?? '',
    })),
  )
  const retryHref = `/practice?subject=${session.subject}&board=${session.examBoard}${session.topic ? `&topic=${encodeURIComponent(session.topic)}` : ''}`

  return (
    <div className="container-page max-w-4xl space-y-6 py-8">
      <section className="bg-card rounded-2xl border p-6 sm:p-8">
        <p className="text-muted-foreground text-sm">
          {examBoardLabel(session.examBoard)} {subjectLabel(session.subject)}
          {session.topic && ` · ${session.topic}`} · {session.mode === 'exam' ? 'Timed exam' : 'Practice'}
        </p>
        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl">{Math.round(score)}%</p>
            <p className={cn('mt-1 text-lg font-medium', TONE[grade.tone])}>
              {grade.label} <span className="text-muted-foreground">· WAEC grade {grade.letter}</span>
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-6 text-sm">
            <div>
              <dt className="text-muted-foreground flex items-center gap-1">
                <Target className="size-3.5" /> Correct
              </dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">
                {row?.correct_count ?? 0}/{session.questionCount}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground flex items-center gap-1">
                <Clock className="size-3.5" /> Time
              </dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{formatDuration(row?.time_taken_seconds)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground flex items-center gap-1">
                <Sparkles className="size-3.5" /> XP
              </dt>
              <dd className="text-highlight mt-1 text-xl font-semibold tabular-nums">+{row?.xp_earned ?? 0}</dd>
            </div>
          </dl>
        </div>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button asChild>
            <Link href={retryHref}>
              <RotateCcw /> New test, same settings
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        </div>
      </section>

      <Panel title="How you did by topic">
        <ul className="space-y-4">
          {topics.map((t) => (
            <li key={t.topic} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5">
              <span className="truncate text-sm font-medium">{t.topic}</span>
              <span className="text-muted-foreground text-sm tabular-nums">
                {t.correct}/{t.total}
              </span>
              <div className="bg-muted h-2 overflow-hidden rounded-full" aria-hidden="true">
                <div
                  className={cn(
                    'h-full rounded-full',
                    t.percentage >= 70 ? 'bg-success' : t.percentage >= 50 ? 'bg-warning' : 'bg-danger',
                  )}
                  style={{ width: `${Math.max(t.percentage, 2)}%` }}
                />
              </div>
              {t.percentage < 70 ? (
                <Link
                  href={`/practice?subject=${session.subject}&board=${session.examBoard}&topic=${encodeURIComponent(t.topic)}`}
                  className="text-primary text-xs font-medium hover:underline"
                >
                  Practise
                </Link>
              ) : (
                <span className="text-success text-xs">Strong</span>
              )}
            </li>
          ))}
        </ul>
      </Panel>

      <ReviewList sessionId={session.id} questions={session.questions} attribution={session.attribution} />
    </div>
  )
}
