import { route, readJson, requireApiUser, consumeQuota, json, ApiError } from '@/lib/api'
import { explainSchema } from '@/lib/validation'
import { createAdminClient } from '@/lib/supabase/admin'
import { complete } from '@/lib/ai/provider'
import { explainPrompt, tutorSystemPrompt } from '@/lib/ai/prompts'
import { serverEnv } from '@/lib/env'
import { getProfile } from '@/lib/supabase/server'
import type { TestQuestionRow, TestSession } from '@/lib/supabase/types'

export const runtime = 'nodejs'
export const maxDuration = 60

/** POST /api/explain — a deeper AI explanation for a question the student has already seen answered. */
export const POST = route(async (request) => {
  const user = await requireApiUser()
  const { sessionId, position } = await readJson(request, explainSchema)
  const admin = createAdminClient()

  const { data: s } = await admin.from('test_sessions').select('*').eq('id', sessionId).maybeSingle()
  const session = s as TestSession | null
  if (!session || session.user_id !== user.id) throw new ApiError(404, 'Question not found.')

  const { data: q } = await admin
    .from('test_questions')
    .select('*')
    .eq('session_id', sessionId)
    .eq('position', position)
    .maybeSingle()
  if (!q) throw new ApiError(404, 'Question not found.')
  const question = q as TestQuestionRow

  const revealed = session.status === 'completed' || (session.mode === 'practice' && question.user_answer !== null)
  if (!revealed) throw new ApiError(403, 'Finish the question first.')

  await consumeQuota(user.id, 'tutor', serverEnv().AI_DAILY_TUTOR_LIMIT)
  const profile = await getProfile()

  const explanation = await complete({
    system: tutorSystemPrompt({
      name: profile?.full_name,
      level: session.level ?? profile?.level,
      subject: session.subject,
    }),
    messages: [
      {
        role: 'user',
        content: explainPrompt({
          question: question.question,
          options: question.options,
          correct: question.correct_answer,
          chosen: question.user_answer,
          subject: session.subject,
          level: session.level,
        }),
      },
    ],
    maxTokens: 700,
    temperature: 0.4,
  })

  return json({ explanation })
})
