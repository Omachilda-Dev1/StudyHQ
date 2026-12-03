import { route, requireApiUser, json, ApiError } from '@/lib/api'
import { roomCodeSchema } from '@/lib/validation'
import { getRoomView } from '@/lib/rooms'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ code: string }> }

/** GET /api/rooms/:code — room state for members. */
export const GET = route<Ctx>(async (_request, { params }) => {
  const user = await requireApiUser()
  const parsed = roomCodeSchema.safeParse((await params).code)
  if (!parsed.success) throw new ApiError(404, 'Room not found.')
  const view = await getRoomView(user.id, parsed.data)
  return json(view, { headers: { 'Cache-Control': 'no-store' } })
})
