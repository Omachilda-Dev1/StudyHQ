import { route, readJson, json, ApiError } from '@/lib/api'
import { contactSchema } from '@/lib/validation'
import { createAdminClient } from '@/lib/supabase/admin'
import { getUser } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export const runtime = 'nodejs'

/** POST /api/contact — store a contact-form message. */
export const POST = route(async (request) => {
  const input = await readJson(request, contactSchema)
  // Honeypot filled in: pretend success so bots learn nothing.
  if (input.website) return json({ ok: true })

  const admin = createAdminClient()
  const { count } = await admin
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('email', input.email)
    .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString())
  if ((count ?? 0) >= 3) {
    throw new ApiError(429, "We've received your messages — we'll reply soon. Please wait before sending more.")
  }

  const user = await getUser()
  const { error } = await admin.from('contact_messages').insert({
    user_id: user?.id ?? null,
    name: input.name,
    email: input.email,
    subject: input.subject,
    message: input.message,
  })
  if (error) throw error
  logger.info('contact.received', { hasUser: Boolean(user) })
  return json({ ok: true }, { status: 201 })
})
