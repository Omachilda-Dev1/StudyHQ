import { after } from 'next/server'
import { route, readJson, requireApiUser, consumeQuota, json } from '@/lib/api'
import { createRoomSchema } from '@/lib/validation'
import { createRoom, cacheQuestions } from '@/lib/rooms'
import { serverEnv } from '@/lib/env'

export const runtime = 'nodejs'
export const maxDuration = 60

/** POST /api/rooms — create an Arena room and prepare its questions. */
export const POST = route(async (request) => {
  const user = await requireApiUser()
  const input = await readJson(request, createRoomSchema)
  await consumeQuota(user.id, 'tests', serverEnv().AI_DAILY_TEST_LIMIT)
  const { room, generated, request: req } = await createRoom(user.id, input)
  after(() => cacheQuestions(req, generated))
  return json({ code: room.code }, { status: 201 })
})
