import { z } from 'zod'
import { route, requireApiUser, json, ApiError } from '@/lib/api'
import { getClientSession } from '@/lib/sessions'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

/** GET /api/sessions/:id — the test as the student may see it (no unrevealed answers). */
export const GET = route<Ctx>(async (_request, { params }) => {
  const user = await requireApiUser()
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) throw new ApiError(404, 'Test not found.')
  const session = await getClientSession(user.id, id)
  return json(session, { headers: { 'Cache-Control': 'no-store' } })
})
