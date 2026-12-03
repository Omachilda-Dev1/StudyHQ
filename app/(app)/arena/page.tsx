import type { Metadata } from 'next'
import Link from 'next/link'
import { Crown, Trophy } from 'lucide-react'
import { EmptyState, PageHeader, Panel } from '@/components/app/ui'
import { createClient, requireUser } from '@/lib/supabase/server'
import { formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { LeaderboardRow } from '@/lib/supabase/types'
import { CreateRoomForm, JoinRoomForm } from './RoomForms'

export const metadata: Metadata = { title: 'Study Arena' }

const PERIODS = [
  { days: 7, label: 'This week' },
  { days: 30, label: 'This month' },
] as const

export default async function ArenaPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const user = await requireUser('/arena')
  const days = (await searchParams).period === '30' ? 30 : 7

  const supabase = await createClient()
  const { data } = await supabase.rpc('get_leaderboard', { p_days: days, p_limit: 20 })
  const rows = ((data ?? []) as LeaderboardRow[]).map((r) => ({ ...r, rank: Number(r.rank), xp: Number(r.xp) }))
  const me = rows.find((r) => r.user_id === user.id)

  return (
    <div className="container-page space-y-8 py-8">
      <PageHeader
        title="Study Arena"
        description="Race friends on the same questions in a live room, and climb the XP leaderboard."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Create a room">
          <CreateRoomForm />
        </Panel>
        <Panel title="Join a room">
          <p className="text-muted-foreground mb-4 text-sm">Got a 6-character code from a friend? Enter it here.</p>
          <JoinRoomForm />
        </Panel>
      </div>

      <Panel
        title={
          <span className="flex items-center gap-2">
            <Trophy className="text-highlight size-4" /> Leaderboard
          </span>
        }
        action={
          <div className="bg-muted inline-flex rounded-lg p-1 text-sm">
            {PERIODS.map((p) => (
              <Link
                key={p.days}
                href={p.days === 7 ? '/arena' : '/arena?period=30'}
                aria-current={days === p.days ? 'page' : undefined}
                className={cn(
                  'rounded-md px-3 py-1 font-medium',
                  days === p.days ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {p.label}
              </Link>
            ))}
          </div>
        }
      >
        {rows.length === 0 ? (
          <EmptyState
            icon={Trophy}
            title="No one on the board yet"
            body="Finish a test to earn XP and claim the top spot."
          />
        ) : (
          <>
            <table className="w-full text-sm">
              <caption className="sr-only">
                XP earned by students {days === 7 ? 'in the last 7 days' : 'in the last 30 days'}
              </caption>
              <thead>
                <tr className="text-muted-foreground border-b text-left text-xs">
                  <th scope="col" className="w-12 pb-2 font-medium">
                    #
                  </th>
                  <th scope="col" className="pb-2 font-medium">
                    Student
                  </th>
                  <th scope="col" className="hidden pb-2 text-right font-medium sm:table-cell">
                    Tests
                  </th>
                  <th scope="col" className="hidden pb-2 text-right font-medium sm:table-cell">
                    Avg
                  </th>
                  <th scope="col" className="pb-2 text-right font-medium">
                    XP
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.user_id} className={cn('border-b last:border-0', r.user_id === user.id && 'bg-primary/5')}>
                    <td className="text-muted-foreground py-3 tabular-nums">
                      {r.rank === 1 ? <Crown className="text-highlight size-4" aria-label="1st" /> : r.rank}
                    </td>
                    <td className="py-3 font-medium">
                      {r.display_name}
                      {r.user_id === user.id && (
                        <span className="text-muted-foreground ml-1.5 text-xs font-normal">(you)</span>
                      )}
                    </td>
                    <td className="hidden py-3 text-right tabular-nums sm:table-cell">{r.tests}</td>
                    <td className="hidden py-3 text-right tabular-nums sm:table-cell">
                      {Math.round(Number(r.avg_score))}%
                    </td>
                    <td className="py-3 text-right font-semibold tabular-nums">{formatNumber(r.xp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!me && (
              <p className="text-muted-foreground mt-4 text-sm">
                You’re not in the top 20 yet.{' '}
                <Link href="/practice" className="text-primary font-medium hover:underline">
                  Take a test
                </Link>{' '}
                to earn XP.
              </p>
            )}
          </>
        )}
      </Panel>
    </div>
  )
}
