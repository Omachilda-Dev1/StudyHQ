import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { ScorePill } from '@/components/app/ui'
import { examBoardLabel, subjectLabel } from '@/lib/constants/exams'
import { timeAgo } from '@/lib/format'
import type { TestSession } from '@/lib/supabase/types'

export function SessionList({ sessions, linkable = true }: { sessions: TestSession[]; linkable?: boolean }) {
  return (
    <ul className="divide-y">
      {sessions.map((s) => {
        const body = (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {subjectLabel(s.subject)}
                {s.topic && <span className="text-muted-foreground font-normal"> · {s.topic}</span>}
              </p>
              <p className="text-muted-foreground text-xs">
                {examBoardLabel(s.exam_board)} · {s.mode === 'exam' ? (s.room_id ? 'Arena' : 'Timed') : 'Practice'} ·{' '}
                {s.correct_count}/{s.question_count} · {timeAgo(s.completed_at)}
              </p>
            </div>
            <ScorePill score={s.score_percentage == null ? null : Number(s.score_percentage)} />
            {linkable && <ChevronRight className="text-muted-foreground size-4" />}
          </>
        )
        return (
          <li key={s.id}>
            {linkable ? (
              <Link
                href={`/practice/${s.id}/results`}
                className="hover:bg-muted/60 -mx-2 flex items-center gap-3 rounded-md px-2 py-3 transition-colors"
              >
                {body}
              </Link>
            ) : (
              <div className="flex items-center gap-3 py-3">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
