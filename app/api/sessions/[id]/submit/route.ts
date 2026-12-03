import { z } from 'zod'
import { route, requireApiUser, json, ApiError } from '@/lib/api'
import { submitSession } from '@/lib/sessions'
import { createAdminClient } from '@/lib/supabase/admin'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

/** POST /api/sessions/:id/submit — grade and close the test. Idempotent. */
export const POST = route<Ctx>(async (_request, { params }) => {
  const user = await requireApiUser()
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) throw new ApiError(404, 'Test not found.')
  const session = await submitSession(user.id, id)
  let roomCode: string | null = null
  if (session.room_id) {
    const { data } = await createAdminClient()
      .from('study_rooms')
      .select('code')
      .eq('id', session.room_id)
      .maybeSingle()
    roomCode = (data?.code as string | undefined) ?? null
  }
  return json({
    roomCode,
    id: session.id,
    score: Number(session.score_percentage ?? 0),
    correct: session.correct_count,
    total: session.question_count,
    xp: session.xp_earned,
    roomId: session.room_id,
  })
})
