import 'server-only'
import { serverEnv } from '@/lib/env'
import { logger, errorMessage } from '@/lib/logger'
import { questionKey, type Question } from '@/lib/ai/normalize'
import { ALOC_EXAM_TYPES, alocSubject, mapAlocQuestion, type AlocQuestion } from './map'

/**
 * Client for ALOC Station v1 (https://aloc.com.ng/docs).
 *
 * Terms that shape this module (ALOC Terms v2.4.0):
 *  - The API key stays on the server and is never sent to the browser.
 *  - Questions are fetched live per test and are NEVER written to our
 *    question_cache: a permanent mirror needs ALOC's dataset licence.
 *  - Free-tier apps must show "Powered by ALOC API" (see ALOC_ATTRIBUTION).
 *
 * Cost: 1 credit per request. `random=true` returns at most 10 questions.
 */

const RANDOM_PAGE = 10
const REQUEST_TIMEOUT_MS = 10_000

export interface PastQuestionRequest {
  subject: string
  examBoard: string
  year?: number
  count: number
}

export function isPastQuestionsConfigured() {
  return Boolean(serverEnv().ALOC_API_KEY)
}

function subjectOverrides(): Record<string, string> {
  const raw = serverEnv().ALOC_SUBJECT_MAP
  if (!raw) return {}
  try {
    return JSON.parse(raw) as Record<string, string>
  } catch {
    logger.error('aloc.bad_subject_map', { hint: 'ALOC_SUBJECT_MAP must be a JSON object' })
    return {}
  }
}

class AlocStop extends Error {}

async function fetchPage(params: URLSearchParams): Promise<AlocQuestion[]> {
  const env = serverEnv()
  const url = `${env.ALOC_API_URL.replace(/\/$/, '')}/questions?${params}`
  const res = await fetch(url, {
    headers: { 'X-API-Key': env.ALOC_API_KEY!, Accept: 'application/json' },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string; message?: string }
    const detail = { status: res.status, error: body.error, message: body.message, subject: params.get('subject') }
    // Auth, quota, tier and rate-limit errors won't fix themselves within this request.
    if ([401, 403, 429].includes(res.status)) {
      logger.error('aloc.unavailable', detail)
      throw new AlocStop(body.message ?? `ALOC returned ${res.status}`)
    }
    logger.warn('aloc.request_failed', detail)
    return []
  }

  const body = (await res.json()) as { data?: unknown }
  return Array.isArray(body.data) ? (body.data as AlocQuestion[]) : []
}

/**
 * Fetches up to `count` distinct, displayable past questions. Returns fewer
 * (possibly none) when the subject/exam/year isn't covered or ALOC is down;
 * callers top up from other sources.
 */
export async function fetchPastQuestions(req: PastQuestionRequest, exclude: Set<string>): Promise<Question[]> {
  if (!isPastQuestionsConfigured() || req.count <= 0) return []
  const examType = ALOC_EXAM_TYPES[req.examBoard]
  const subject = alocSubject(req.subject, subjectOverrides())
  if (!examType || !subject) return []

  const out: Question[] = []
  // Random pages can overlap, so allow a few extra calls, but stop early when a page adds nothing new.
  const maxCalls = Math.ceil(req.count / RANDOM_PAGE) + 2
  let calls = 0
  let fetched = 0

  try {
    while (out.length < req.count && calls < maxCalls) {
      const params = new URLSearchParams({ subject, examType, random: 'true', limit: String(RANDOM_PAGE) })
      if (req.year) params.set('year', String(req.year))
      calls++
      const page = await fetchPage(params)
      fetched += page.length
      let added = 0
      for (const raw of page) {
        const q = mapAlocQuestion(raw)
        if (!q) continue
        const key = questionKey(q)
        if (exclude.has(key)) continue
        exclude.add(key)
        out.push(q)
        added++
        if (out.length >= req.count) break
      }
      if (page.length === 0 || added === 0) break
    }
  } catch (err) {
    if (!(err instanceof AlocStop)) logger.warn('aloc.error', { error: errorMessage(err) })
  }

  logger.info('aloc.fetched', {
    subject,
    examType,
    year: req.year ?? null,
    calls,
    fetched,
    usable: out.length,
    requested: req.count,
  })
  return out
}
