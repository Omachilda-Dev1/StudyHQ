import { route, readJson, requireApiUser, consumeQuota } from '@/lib/api'
import { tutorSchema } from '@/lib/validation'
import { stream } from '@/lib/ai/provider'
import { tutorSystemPrompt } from '@/lib/ai/prompts'
import { serverEnv } from '@/lib/env'
import { getProfile } from '@/lib/supabase/server'
import { logger, errorMessage } from '@/lib/logger'

export const runtime = 'nodejs'
export const maxDuration = 60

/** POST /api/tutor — streams the tutor's reply as plain text. */
export const POST = route(async (request) => {
  const user = await requireApiUser()
  const { messages, subject } = await readJson(request, tutorSchema)
  await consumeQuota(user.id, 'tutor', serverEnv().AI_DAILY_TUTOR_LIMIT)
  const profile = await getProfile()

  const generator = stream({
    system: tutorSystemPrompt({ name: profile?.full_name, level: profile?.level, subject }),
    // Keep the most recent turns to bound prompt size.
    messages: messages.slice(-16),
  })

  // Pull the first chunk before responding so provider errors become a proper JSON error.
  const first = await generator.next()
  const encoder = new TextEncoder()

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      if (!first.done && first.value) controller.enqueue(encoder.encode(first.value))
    },
    async pull(controller) {
      try {
        const { value, done } = await generator.next()
        if (done) controller.close()
        else controller.enqueue(encoder.encode(value))
      } catch (err) {
        logger.error('tutor.stream_failed', { error: errorMessage(err) })
        controller.enqueue(encoder.encode('\n\n_The connection to the tutor was interrupted. Please try again._'))
        controller.close()
      }
    },
    async cancel() {
      await generator.return(undefined)
    },
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
})
