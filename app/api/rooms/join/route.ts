import { route, readJson, requireApiUser, json } from '@/lib/api'
import { joinRoomSchema } from '@/lib/validation'
import { joinRoom } from '@/lib/rooms'

export const runtime = 'nodejs'

/** POST /api/rooms/join — join a waiting room by code. */
export const POST = route(async (request) => {
  const user = await requireApiUser()
  const { code } = await readJson(request, joinRoomSchema)
  const room = await joinRoom(user.id, code)
  return json({ code: room.code })
})
