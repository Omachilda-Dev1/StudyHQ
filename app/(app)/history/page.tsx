import type { Metadata } from 'next'
import Link from 'next/link'
import { History } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, PageHeader, Panel } from '@/components/app/ui'
import { SessionList } from '@/components/app/SessionList'
import { createClient, requireUser } from '@/lib/supabase/server'
import type { TestSession } from '@/lib/supabase/types'

export const metadata: Metadata = { title: 'History' }

const PAGE_SIZE = 25

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await requireUser('/history')
  const page = Math.max(1, Number.parseInt((await searchParams).page ?? '1', 10) || 1)
  const from = (page - 1) * PAGE_SIZE

  const supabase = await createClient()
  const { data, count } = await supabase
    .from('test_sessions')
    .select('*', { count: 'exact' })
    .eq('user_id', user.id)
    .eq('status', 'completed')
    .order('completed_at', { ascending: false })
    .range(from, from + PAGE_SIZE - 1)

  const sessions = (data ?? []) as TestSession[]
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE))

  return (
    <div className="container-page max-w-3xl space-y-6 py-8">
      <PageHeader title="Test history" description={count ? `${count} completed tests` : undefined} />
      {sessions.length === 0 ? (
        <EmptyState
          icon={History}
          title="No completed tests yet"
          body="Tests you finish will be listed here with your score and a full answer review."
          action={
            <Button asChild>
              <Link href="/practice">Take a test</Link>
            </Button>
          }
        />
      ) : (
        <Panel>
          <SessionList sessions={sessions} />
          {totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-4 flex items-center justify-between border-t pt-4 text-sm">
              {page > 1 ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/history?page=${page - 1}`}>Newer</Link>
                </Button>
              ) : (
                <span />
              )}
              <span className="text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/history?page=${page + 1}`}>Older</Link>
                </Button>
              ) : (
                <span />
              )}
            </nav>
          )}
        </Panel>
      )}
    </div>
  )
}
