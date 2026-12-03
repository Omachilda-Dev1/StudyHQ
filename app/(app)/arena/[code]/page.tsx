import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Swords } from 'lucide-react'
import { requireUser } from '@/lib/supabase/server'
import { getRoomView } from '@/lib/rooms'
import { ApiError } from '@/lib/api'
import { roomCodeSchema } from '@/lib/validation'
import { EmptyState, Panel } from '@/components/app/ui'
import { JoinRoomForm } from '../RoomForms'
import { RoomView } from './RoomView'

export const metadata: Metadata = { title: 'Arena room' }

export default async function RoomPage({ params }: { params: Promise<{ code: string }> }) {
  const parsed = roomCodeSchema.safeParse((await params).code)
  if (!parsed.success) notFound()
  const code = parsed.data
  const user = await requireUser(`/arena/${code}`)

  let view: Awaited<ReturnType<typeof getRoomView>> | null = null
  try {
    view = await getRoomView(user.id, code)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound()
    if (!(err instanceof ApiError && err.code === 'not_member')) throw err
  }

  if (view) return <RoomView initial={view} />

  return (
    <div className="container-page max-w-md py-12">
      <Panel>
        <EmptyState icon={Swords} title={`Join room ${code}?`} body="You’ve been invited to a StudyHQ quiz room." />
        <div className="mt-6">
          <JoinRoomForm defaultCode={code} />
        </div>
      </Panel>
    </div>
  )
}
