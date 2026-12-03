import { after } from 'next/server'
import { route, readJson, requireApiUser, consumeQuota, json, ApiError } from '@/lib/api'
import { createSessionSchema } from '@/lib/validation'
import { getQuestions, cacheQuestions } from '@/lib/ai/questions'
import { createSession } from '@/lib/sessions'
import { serverEnv } from '@/lib/env'

export const runtime = 'nodejs'
export const maxDuration = 60

/** POST /api/sessions — build a question set and start a test. */
export const POST = route(async (request) => {
  const user = await requireApiUser()
  const input = await readJson(request, createSessionSchema)
  await consumeQuota(user.id, 'tests', serverEnv().AI_DAILY_TEST_LIMIT)

  const req = {
    subject: input.subject,
    examBoard: input.examBoard,
    level: input.level,
    topic: input.topic,
    difficulty: input.difficulty,
    count: input.count,
    preference: input.source,
    year: input.year,
  }
  const set = await getQuestions(req)

  if (set.questions.length < Math.min(5, input.count)) {
    throw new ApiError(
      503,
      "We couldn't prepare questions for this subject right now. Please try again in a minute or pick another subject.",
      'no_questions',
    )
  }

  const id = await createSession(user.id, {
    subject: input.subject,
    examBoard: input.examBoard,
    level: input.level,
    topic: input.topic,
    difficulty: input.difficulty,
    mode: input.mode,
    questions: set.questions,
    source: set.source,
  })

  after(() => cacheQuestions(req, set.generated))

  return json(
    { id, delivered: set.questions.length, requested: input.count, source: set.source, counts: set.counts },
    { status: 201 },
  )
})
