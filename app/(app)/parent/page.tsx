import type { Metadata } from 'next'
import Link from 'next/link'
import { AlertTriangle, Flame, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, PageHeader, Panel, ScorePill, Stat } from '@/components/app/ui'
import { SessionList } from '@/components/app/SessionList'
import { getProfile, requireUser } from '@/lib/supabase/server'
import { getChildren } from '@/lib/parent'
import { effectiveStreak } from '@/lib/scoring'
import { examBoardLabel, levelLabel, subjectLabel } from '@/lib/constants/exams'
import { timeAgo } from '@/lib/format'
import { LinkChildForm, UnlinkButton } from './ParentForms'

export const metadata: Metadata = { title: 'My students' }

export default async function ParentPage() {
  const user = await requireUser('/parent')
  const profile = await getProfile()

  if (profile?.role !== 'parent') {
    return (
      <div className="container-page max-w-xl py-12">
        <EmptyState
          icon={UserPlus}
          title="This page is for parents and teachers"
          body="To follow a student’s progress, switch your account type to Parent in Settings. Students can share their parent code from Settings too."
          action={
            <Button asChild>
              <Link href="/settings">Open settings</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const children = await getChildren(user.id)

  return (
    <div className="container-page space-y-8 py-8">
      <PageHeader title="My students" description="Follow scores, streaks and the topics that need attention." />

      <Panel title="Link a student">
        <p className="text-muted-foreground mb-4 text-sm">
          Ask your child or student for the 8-character parent code shown in their StudyHQ Settings.
        </p>
        <LinkChildForm />
      </Panel>

      {children.length === 0 ? (
        <EmptyState
          icon={UserPlus}
          title="No students linked yet"
          body="Once you add a code, their progress will appear here."
        />
      ) : (
        children.map(({ profile: child, stats }) => {
          const streak = effectiveStreak(child.daily_streak, child.last_active_date)
          return (
            <section key={child.id} className="bg-card space-y-4 rounded-2xl border p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{child.full_name ?? 'Student'}</h2>
                  <p className="text-muted-foreground text-sm">
                    {[levelLabel(child.level), child.exam_board ? examBoardLabel(child.exam_board) : null]
                      .filter(Boolean)
                      .join(' · ') || 'Profile not completed'}
                    {' · '}Last test {timeAgo(stats.lastActiveAt)}
                  </p>
                </div>
                <UnlinkButton childId={child.id} name={child.full_name ?? 'this student'} />
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <Stat label="Tests taken" value={stats.totalTests} />
                <Stat label="Average score" value={stats.avgScore == null ? '—' : `${Math.round(stats.avgScore)}%`} />
                <Stat label="Day streak" icon={Flame} value={streak} />
                <Stat label="Questions answered" value={stats.questionsAnswered} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <AlertTriangle className="text-warning size-4" /> Topics needing attention
                  </h3>
                  {stats.weakTopics.length ? (
                    <ul className="space-y-2 text-sm">
                      {stats.weakTopics.map((t) => (
                        <li key={`${t.subject}-${t.topic}`} className="flex justify-between gap-3">
                          <span className="truncate">
                            {t.topic} <span className="text-muted-foreground">· {subjectLabel(t.subject)}</span>
                          </span>
                          <ScorePill score={t.percentage} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground text-sm">Nothing flagged yet.</p>
                  )}
                </div>
                <div className="rounded-xl border p-4">
                  <h3 className="mb-1 text-sm font-semibold">Recent tests</h3>
                  {stats.recent.length ? (
                    <SessionList sessions={stats.recent.slice(0, 4)} linkable={false} />
                  ) : (
                    <p className="text-muted-foreground text-sm">No tests yet.</p>
                  )}
                </div>
              </div>
            </section>
          )
        })
      )}
    </div>
  )
}
