import 'server-only'
import { NextResponse } from 'next/server'
import { ZodError, type ZodType } from 'zod'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { AiUnavailableError } from '@/lib/ai/provider'
import { logger, errorMessage } from '@/lib/logger'

/** Error with a safe, user-facing message and HTTP status. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function json<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init)
}

export async function readJson<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    throw new ApiError(400, 'Request body must be valid JSON.')
  }
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const field = issue?.path.join('.')
    const message =
      issue?.message === 'Required' && field
        ? `Missing required field: ${field}.`
        : (issue?.message ?? 'Invalid request.')
    throw new ApiError(400, message, 'validation_error')
  }
  return parsed.data
}

export async function requireApiUser(): Promise<User> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) throw new ApiError(401, 'Please sign in to continue.', 'unauthorized')
  return data.user
}

/** Enforces a per-user daily quota for AI-backed endpoints. */
export async function consumeQuota(userId: string, kind: 'tests' | 'tutor', limit: number) {
  const { data, error } = await createAdminClient().rpc('consume_ai_quota', {
    p_user: userId,
    p_kind: kind,
    p_limit: limit,
  })
  if (error) {
    // Fail open on quota bookkeeping errors rather than blocking students.
    logger.error('quota.check_failed', { kind, error: error.message })
    return
  }
  if (data === false) {
    throw new ApiError(
      429,
      kind === 'tests'
        ? `You've reached today's limit of ${limit} new tests. It resets at midnight (Lagos time).`
        : `You've reached today's limit of ${limit} tutor messages. It resets at midnight (Lagos time).`,
      'rate_limited',
    )
  }
}

function isCrossSite(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host !== new URL(request.url).host
  } catch {
    return true
  }
}

/**
 * Wraps a route handler with CSRF protection for mutations and consistent
 * error responses. Unexpected errors are logged and hidden from the client.
 */
export function route<Ctx>(handler: (request: Request, ctx: Ctx) => Promise<Response>) {
  return async (request: Request, ctx: Ctx): Promise<Response> => {
    try {
      if (request.method !== 'GET' && request.method !== 'HEAD' && isCrossSite(request)) {
        throw new ApiError(403, 'Cross-site requests are not allowed.')
      }
      return await handler(request, ctx)
    } catch (err) {
      if (err instanceof ApiError) {
        return json({ error: err.message, code: err.code }, { status: err.status })
      }
      if (err instanceof ZodError) {
        return json({ error: err.issues[0]?.message ?? 'Invalid request.' }, { status: 400 })
      }
      if (err instanceof AiUnavailableError) {
        logger.error('api.ai_unavailable', { path: new URL(request.url).pathname, error: err.message })
        return json(
          { error: 'Our AI tutor is temporarily unavailable. Please try again in a minute.', code: 'ai_unavailable' },
          { status: 503 },
        )
      }
      logger.error('api.unhandled', { path: new URL(request.url).pathname, error: errorMessage(err) })
      return json({ error: 'Something went wrong on our side. Please try again.' }, { status: 500 })
    }
  }
}
