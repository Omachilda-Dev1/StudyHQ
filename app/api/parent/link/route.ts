import { route, readJson, requireApiUser, json } from '@/lib/api'
import { parentLinkSchema } from '@/lib/validation'
import { linkChild } from '@/lib/parent'

export const runtime = 'nodejs'

/** POST /api/parent/link — a parent links a student using the student's parent code. */
export const POST = route(async (request) => {
  const user = await requireApiUser()
  const { code } = await readJson(request, parentLinkSchema)
  const child = await linkChild(user.id, code)
  return json(child, { status: 201 })
})
