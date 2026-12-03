import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'
import { safeNextPath } from '@/lib/validation'
import { logger } from '@/lib/logger'

/**
 * Handles links from Supabase emails (sign-up confirmation, password reset,
 * magic links). Supports both the PKCE `code` flow and `token_hash` links.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = safeNextPath(searchParams.get('next'))

  const supabase = await createClient()
  let error: { message: string } | null = null

  if (code) {
    ;({ error } = await supabase.auth.exchangeCodeForSession(code))
  } else if (tokenHash && type) {
    ;({ error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash }))
  } else {
    error = { message: 'missing code' }
  }

  if (error) {
    logger.warn('auth.callback_failed', { error: error.message })
    return NextResponse.redirect(new URL('/auth/login?error=link_expired', origin))
  }

  const dest = type === 'recovery' ? '/auth/reset-password' : next
  return NextResponse.redirect(new URL(dest, origin))
}
