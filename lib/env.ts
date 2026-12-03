import { z } from 'zod'

/**
 * Environment access with validation.
 *
 * Public values are inlined by Next.js at build time, so they must be read via
 * literal `process.env.NEXT_PUBLIC_*` references (no dynamic lookups).
 */

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
})

export function publicEnv() {
  const parsed = publicSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  })
  if (!parsed.success) {
    throw new Error(
      `Missing or invalid public environment variables: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}. See .env.example.`,
    )
  }
  return parsed.data
}

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  GROQ_API_KEY: z.string().optional(),
  GROQ_MODEL: z.string().default('llama-3.3-70b-versatile'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  AI_DAILY_TEST_LIMIT: z.coerce.number().int().positive().default(40),
  AI_DAILY_TUTOR_LIMIT: z.coerce.number().int().positive().default(60),
  ALOC_API_KEY: z.string().optional(),
  ALOC_API_URL: z.string().url().default('https://dev.aloc.com.ng/api/v1'),
  ALOC_SUBJECT_MAP: z.string().optional(),
  // Free ALOC plans must show "Powered by ALOC API". Set to false only on a paid plan.
  ALOC_ATTRIBUTION: z.enum(['true', 'false']).default('true'),
})

export type ServerEnv = z.infer<typeof serverSchema>

let cachedServerEnv: ServerEnv | null = null

export function serverEnv(): ServerEnv {
  if (typeof window !== 'undefined') {
    throw new Error('serverEnv() must not be called in the browser')
  }
  if (cachedServerEnv) return cachedServerEnv
  const parsed = serverSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    GROQ_API_KEY: process.env.GROQ_API_KEY || undefined,
    GROQ_MODEL: process.env.GROQ_MODEL || undefined,
    // GOOGLE_API_KEY accepted for backwards compatibility with older setups
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || undefined,
    GEMINI_MODEL: process.env.GEMINI_MODEL || undefined,
    AI_DAILY_TEST_LIMIT: process.env.AI_DAILY_TEST_LIMIT || undefined,
    AI_DAILY_TUTOR_LIMIT: process.env.AI_DAILY_TUTOR_LIMIT || undefined,
    ALOC_API_KEY: process.env.ALOC_API_KEY || undefined,
    ALOC_API_URL: process.env.ALOC_API_URL || undefined,
    ALOC_SUBJECT_MAP: process.env.ALOC_SUBJECT_MAP || undefined,
    ALOC_ATTRIBUTION: process.env.ALOC_ATTRIBUTION || undefined,
  })
  if (!parsed.success) {
    throw new Error(
      `Missing or invalid server environment variables: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}. See .env.example.`,
    )
  }
  cachedServerEnv = parsed.data
  return cachedServerEnv
}

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return explicit.replace(/\/$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return 'http://localhost:3000'
}
