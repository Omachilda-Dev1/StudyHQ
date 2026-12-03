import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowRight, BookOpenCheck, Flame, PlayCircle, Sparkles, Target, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, PageHeader, Panel, ScorePill, Stat, TextLink } from '@/components/app/ui'
import { SessionList } from '@/components/app/SessionList'
import { ScoreTrend } from '@/components/dashboard/ScoreTrend'
import { createClient, getProfile, requireUser } from '@/lib/supabase/server'
import { getStudentStats } from '@/lib/stats'
import { effectiveStreak } from '@/lib/scoring'
import { firstName } from '@/lib/names'
import { examBoardLabel, subjectLabel } from '@/lib/constants/exams'
import { formatNumber } from '@/lib/format'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const user = await requireUser('/dashboard')
  const profile = await getProfile()
  if (profile?.role === 'parent') redirect('/parent')

  const stats = await getStudentStats(await createClient(), user.id)
  const streak = effectiveStreak(profile?.daily_streak ?? 0, profile?.last_active_date ?? null)
  const name = firstName(profile?.full_name, user.email)
  const isNew = stats.totalTests === 0

  return (
    <div className="container-page space-y-8 py-8">
      <PageHeader
        title={`Welcome${isNew ? '' : ' back'}, ${name}`}
        description={
          isNew
            ? 'Take your first test to see where you stand.'
            : streak > 0
              ? `You're on a ${streak}-day streak. Keep it going today.`
              : 'Finish a test today to start a new streak.'
        }
        actions={
          <Button asChild size="lg">
            <Link href="/practice">
              <PlayCircle /> New test
            </Link>
          </Button>
        }
      />

      {!profile?.exam_board && (
        <div className="border-highlight/40 bg-highlight-soft flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            <span className="font-medium">Tell us which exam you’re preparing for</span>
            <span className="text-muted-foreground"> so we can set up your tests faster.</span>
          </p>
          <Button asChild variant="outline" size="sm">
            <Link href="/settings">Complete profile</Link>
          </Button>
        </div>
      )}

      {stats.inProgress && (
        <Link
          href={`/practice/${stats.inProgress.id}`}
          className="bg-card hover:bg-muted/50 flex items-center justify-between gap-4 rounded-xl border p-4 transition-colors"
        >
          <div>
            <p className="font-medium">Continue your {subjectLabel(stats.inProgress.subject)} test</p>
            <p className="text-muted-foreground text-sm">
              {examBoardLabel(stats.inProgress.exam_board)} · {stats.inProgress.question_count} questions ·{' '}
              {stats.inProgress.mode === 'exam' ? 'Timed' : 'Practice'}
            </p>
          </div>
          <ArrowRight className="text-muted-foreground size-5 shrink-0" />
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Day streak" icon={Flame} value={streak} hint={`Best: ${profile?.longest_streak ?? 0} days`} />
        <Stat
          label="Tests taken"
          icon={BookOpenCheck}
          value={formatNumber(stats.totalTests)}
          hint={`${formatNumber(stats.questionsAnswered)} questions answered`}
        />
        <Stat
          label="Average score"
          icon={Target}
          value={stats.avgScore == null ? '—' : `${Math.round(stats.avgScore)}%`}
          hint={stats.bestScore == null ? 'No tests yet' : `Best: ${Math.round(stats.bestScore)}%`}
        />
        <Stat
          label="Total XP"
          icon={Trophy}
          value={formatNumber(profile?.total_xp ?? 0)}
          hint={<TextLink href="/arena">See leaderboard</TextLink>}
        />
      </div>

      {isNew ? (
        <EmptyState
          icon={Sparkles}
          title="Your progress will show up here"
          body="Start with a 10-question practice test. You’ll see the answer and explanation after every question."
          action={
            <Button asChild>
              <Link href="/practice">Start my first test</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Panel title="Recent scores">
              {stats.trend.length >= 2 ? (
                <ScoreTrend data={stats.trend} />
              ) : (
                <p className="text-muted-foreground text-sm">Finish one more test to see your trend.</p>
              )}
            </Panel>
            <Panel title="Recent tests" action={<TextLink href="/history">View all</TextLink>}>
              <SessionList sessions={stats.recent.slice(0, 5)} />
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel title="Focus next">
              {stats.weakTopics.length ? (
                <ul className="space-y-3">
                  {stats.weakTopics.map((t) => (
                    <li key={`${t.subject}-${t.topic}`} className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{t.topic}</p>
                        <p className="text-muted-foreground text-xs">
                          {subjectLabel(t.subject)} · {t.correct}/{t.total} correct
                        </p>
                      </div>
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/practice?subject=${t.subject}&topic=${encodeURIComponent(t.topic)}`}>
                          Practise
                        </Link>
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">
                  No weak topics yet. Topics where you score under 70% will appear here.
                </p>
              )}
            </Panel>

            <Panel title="By subject">
              <ul className="space-y-3">
                {stats.subjects.slice(0, 6).map((s) => (
                  <li key={s.subject} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate">
                      {subjectLabel(s.subject)}{' '}
                      <span className="text-muted-foreground">
                        · {s.tests} {s.tests === 1 ? 'test' : 'tests'}
                      </span>
                    </span>
                    <ScorePill score={s.avgScore} />
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}
    </div>
  )
}
