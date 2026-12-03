import 'server-only'
import { createHash } from 'node:crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import { logger, errorMessage } from '@/lib/logger'
import type { Difficulty, QuestionDifficulty, QuestionSource } from '@/lib/supabase/types'
import { complete, isAiConfigured } from './provider'
import { QUESTION_SYSTEM_PROMPT, questionPrompt } from './prompts'
import { extractQuestionArray, normalizeQuestion, questionKey, type Question } from './normalize'
import { QUESTION_BANK } from './question-bank'
import { fetchPastQuestions } from '@/lib/past-questions/aloc'
import { supportsPastQuestions } from '@/lib/past-questions/map'

export type SourcePreference = 'past' | 'ai' | 'mixed'

export interface QuestionRequest {
  subject: string
  examBoard: string
  level?: string
  topic?: string
  difficulty: Difficulty
  count: number
  /** Which kind of questions the student asked for. Defaults to AI. */
  preference?: SourcePreference
  /** Past questions only: restrict to one exam year. */
  year?: number
}

export interface QuestionSet {
  questions: Question[]
  source: QuestionSource
  /** How many questions came from each source. */
  counts: { past: number; ai: number; fallback: number }
  /** Questions produced fresh by the AI, to be cached after the response. */
  generated: Question[]
}

const BATCH_SIZE = 10
const MAX_PARALLEL_BATCHES = 3

function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function defaultDifficulty(d: Difficulty): QuestionDifficulty {
  return d === 'mixed' ? 'medium' : d
}

async function generateBatch(req: QuestionRequest, count: number, avoid: string[]): Promise<Question[]> {
  const text = await complete({
    system: QUESTION_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: questionPrompt({ ...req, count, avoid }) }],
    json: true,
    temperature: 0.8,
    maxTokens: Math.min(8000, 450 * count + 500),
  })
  return extractQuestionArray(text)
    .map((raw) => normalizeQuestion(raw, defaultDifficulty(req.difficulty)))
    .filter((q): q is Question => q !== null)
}

async function generateWithAi(req: QuestionRequest): Promise<Question[]> {
  const batches: number[] = []
  for (let left = req.count; left > 0; left -= BATCH_SIZE) batches.push(Math.min(BATCH_SIZE, left))

  const results: Question[] = []
  for (let i = 0; i < batches.length; i += MAX_PARALLEL_BATCHES) {
    const wave = batches.slice(i, i + MAX_PARALLEL_BATCHES)
    const avoid = results.map((q) => q.question)
    const settled = await Promise.allSettled(wave.map((n) => generateBatch(req, n, avoid)))
    for (const s of settled) {
      if (s.status === 'fulfilled') results.push(...s.value)
      else logger.warn('questions.batch_failed', { error: errorMessage(s.reason) })
    }
  }
  return results
}

async function fromCache(req: QuestionRequest, needed: number, exclude: Set<string>): Promise<Question[]> {
  if (needed <= 0) return []
  try {
    const admin = createAdminClient()
    let query = admin
      .from('question_cache')
      .select('id, question_data')
      .eq('subject', req.subject)
      .eq('exam_board', req.examBoard)
      .order('usage_count', { ascending: true })
      .limit(needed * 4)
    if (req.difficulty !== 'mixed') query = query.eq('difficulty', req.difficulty)
    if (req.topic) query = query.ilike('topic', `%${req.topic.replace(/[%_]/g, '')}%`)

    const { data, error } = await query
    if (error) throw error

    const picked: { id: string; q: Question }[] = []
    for (const row of shuffle(data ?? [])) {
      const q = normalizeQuestion(row.question_data)
      if (!q || exclude.has(questionKey(q))) continue
      exclude.add(questionKey(q))
      picked.push({ id: row.id as string, q: { ...q, origin: { kind: 'cache' } } })
      if (picked.length >= needed) break
    }
    return picked.map((p) => p.q)
  } catch (err) {
    logger.warn('questions.cache_read_failed', { error: errorMessage(err) })
    return []
  }
}

function fromBank(req: QuestionRequest, needed: number, exclude: Set<string>): Question[] {
  if (needed <= 0) return []
  const pool = QUESTION_BANK[req.subject] ?? []
  const out: Question[] = []
  for (const raw of shuffle(pool)) {
    const q = normalizeQuestion(raw)
    if (!q || exclude.has(questionKey(q))) continue
    if (req.difficulty !== 'mixed' && q.difficulty !== req.difficulty && pool.length > needed * 2) continue
    exclude.add(questionKey(q))
    out.push({ ...q, origin: { kind: 'bank' } })
    if (out.length >= needed) break
  }
  return out
}

/**
 * Builds a question set: fresh AI questions first, topped up from the cache,
 * then from the built-in bank. May return fewer than requested if every source
 * is exhausted — callers decide whether that's acceptable.
 */
export async function getQuestions(req: QuestionRequest): Promise<QuestionSet> {
  const seen = new Set<string>()
  const questions: Question[] = []
  let generated: Question[] = []
  const preference = req.preference ?? 'ai'

  // 1. Real past questions. Topic filtering needs ALOC's paid metadata tier, so a topic means AI questions.
  let past: Question[] = []
  if (preference !== 'ai' && !req.topic && supportsPastQuestions(req.examBoard)) {
    const target = preference === 'past' ? req.count : Math.ceil(req.count / 2)
    past = await fetchPastQuestions(
      { subject: req.subject, examBoard: req.examBoard, year: req.year, count: target },
      seen,
    )
    questions.push(...past)
  }

  // 2. AI questions for whatever is still needed.
  const aiNeeded = req.count - questions.length
  if (aiNeeded > 0 && isAiConfigured()) {
    try {
      generated = (await generateWithAi({ ...req, count: aiNeeded })).filter((q) => {
        const key = questionKey(q)
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      generated = generated.slice(0, aiNeeded)
      questions.push(...generated)
    } catch (err) {
      logger.warn('questions.ai_failed', { error: errorMessage(err) })
    }
  }

  const beforeFallback = questions.length
  let source: QuestionSource = 'ai'
  if (questions.length < req.count) {
    const cached = await fromCache(req, req.count - questions.length, seen)
    if (cached.length) source = questions.length ? source : 'cache'
    questions.push(...cached)
  }
  if (questions.length < req.count) {
    const banked = fromBank(req, req.count - questions.length, seen)
    if (banked.length && questions.length === 0) source = 'bank'
    questions.push(...banked)
  }
  if (generated.length === 0 && source === 'ai') source = questions.length ? 'cache' : 'bank'
  if (past.length) source = past.length === questions.length ? 'past' : 'mixed'

  logger.info('questions.built', {
    subject: req.subject,
    requested: req.count,
    delivered: questions.length,
    past: past.length,
    generated: generated.length,
    source,
  })

  return {
    questions: questions.slice(0, req.count),
    source,
    generated,
    counts: { past: past.length, ai: generated.length, fallback: questions.length - beforeFallback },
  }
}

export function hashQuestion(q: Question) {
  return createHash('sha256').update(questionKey(q)).digest('hex')
}

/** Stores freshly generated questions so they can be served when the AI is down. */
export async function cacheQuestions(req: QuestionRequest, questions: Question[]) {
  if (!questions.length) return
  try {
    const admin = createAdminClient()
    const rows = questions.map((q) => ({
      subject: req.subject,
      exam_board: req.examBoard,
      level: req.level ?? null,
      topic: q.topic,
      difficulty: q.difficulty,
      question_hash: hashQuestion(q),
      question_data: q,
    }))
    const { error } = await admin
      .from('question_cache')
      .upsert(rows, { onConflict: 'question_hash', ignoreDuplicates: true })
    if (error) throw error
  } catch (err) {
    logger.warn('questions.cache_write_failed', { error: errorMessage(err) })
  }
}
