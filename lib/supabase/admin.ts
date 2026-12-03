import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { publicEnv, serverEnv } from '@/lib/env'

let adminClient: SupabaseClient | null = null

/**
 * Service-role client. Bypasses RLS — only use it in server code AFTER the
 * caller's identity and permissions have been checked.
 */
export function createAdminClient(): SupabaseClient {
  if (adminClient) return adminClient
  adminClient = createClient(publicEnv().NEXT_PUBLIC_SUPABASE_URL, serverEnv().SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  return adminClient
}
