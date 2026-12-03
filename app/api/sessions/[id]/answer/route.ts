import { z } from 'zod'
import { route, readJson, requireApiUser, json, ApiError } from '@/lib/api'
import { answerSchema } from '@/lib/validation'
import { answerQuestion } from '@/lib/sessions'

export const runtime = 'nodejs'

type Ctx = { params: Promise<{ id: string }> }

/**
 * POST /api/sessions/:id/answer — record an answer. In practice mode the
 * response reveals the correct answer and explanation; in exam mode it doesn't.
 */
export const POST = route<Ctx>(async (request, { params }) => {
  const user = await requireApiUser()
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) throw new ApiError(404, 'Test not found.')
  const { position, answer } = await readJson(request, answerSchema)
  const question = await answerQuestion(user.id, id, position, answer)
  return json({ question })
})
