import { route, requireApiUser, json, ApiError } from '@/lib/api'
import { roomCodeSchema } from '@/lib/validation'
import { leaveRoom } from '@/lib/rooms'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ code: string }> }

/** POST /api/rooms/:code/leave — leave a waiting room (the host closes it). */
export const POST = route<Ctx>(async (_request, { params }) => {
  const user = await requireApiUser()
  const parsed = roomCodeSchema.safeParse((await params).code)
  if (!parsed.success) throw new ApiError(404, 'Room not found.')
  return json(await leaveRoom(user.id, parsed.data))
})
