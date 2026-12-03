import { route, requireApiUser, json, ApiError } from '@/lib/api'
import { roomCodeSchema } from '@/lib/validation'
import { startRoom } from '@/lib/rooms'

export const runtime = 'nodejs'
export const maxDuration = 30

type Ctx = { params: Promise<{ code: string }> }

/** POST /api/rooms/:code/start — host starts the competition for everyone. */
export const POST = route<Ctx>(async (_request, { params }) => {
  const user = await requireApiUser()
  const parsed = roomCodeSchema.safeParse((await params).code)
  if (!parsed.success) throw new ApiError(404, 'Room not found.')
  const room = await startRoom(user.id, parsed.data)
  return json({ status: room.status, endsAt: room.ends_at })
})
