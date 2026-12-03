import type { Metadata } from 'next'
import { PageHeader } from '@/components/app/ui'
import { getProfile } from '@/lib/supabase/server'
import { isExamBoard, isSubject } from '@/lib/constants/exams'
import { SetupForm } from './SetupForm'

export const metadata: Metadata = { title: 'New test' }

export default async function PracticeSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; topic?: string; board?: string }>
}) {
  const [profile, params] = await Promise.all([getProfile(), searchParams])
  const subject =
    params.subject && isSubject(params.subject) ? params.subject : (profile?.subjects?.find(isSubject) ?? '')
  const board =
    params.board && isExamBoard(params.board)
      ? params.board
      : profile?.exam_board && isExamBoard(profile.exam_board)
        ? profile.exam_board
        : 'jamb'

  return (
    <div className="container-page max-w-3xl space-y-8 py-8">
      <PageHeader
        title="Set up a test"
        description="Questions are written fresh for you, so no two tests are the same."
      />
      <SetupForm
        defaults={{
          subject,
          examBoard: board,
          topic: params.topic?.slice(0, 80) ?? '',
          level: profile?.level ?? undefined,
        }}
      />
    </div>
  )
}
