import { z } from 'zod'
import type { AnswerLetter, QuestionDifficulty } from '@/lib/supabase/types'

/** A validated multiple-choice question. Options are stored without "A." prefixes. */
export interface Question {
  question: string
  options: [string, string, string, string]
  correctAnswer: AnswerLetter
  explanation: string
  topic: string
  difficulty: QuestionDifficulty
  /** Where the question came from. Absent means AI-generated. */
  origin?: QuestionOrigin
}

export interface QuestionOrigin {
  kind: 'ai' | 'past' | 'cache' | 'bank'
  /** Past questions only: the exam that set it, e.g. "jamb", and the year it was set. */
  examType?: string
  year?: number
  /** Past questions only: the provider's ID, used to report mistakes. */
  externalId?: string
}

export const LETTERS: AnswerLetter[] = ['A', 'B', 'C', 'D']

const OPTION_PREFIX = /^\s*\(?([A-Da-d])[).:\-]\s+/

export function stripOptionPrefix(option: string): string {
  return option.replace(OPTION_PREFIX, '').trim()
}

const rawQuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.union([z.string(), z.number()])),
  correctAnswer: z.string().optional(),
  correct_answer: z.string().optional(),
  answer: z.string().optional(),
  explanation: z.string().optional().default(''),
  topic: z.string().optional().default('General'),
  difficulty: z.string().optional().default('medium'),
})

function resolveAnswer(raw: string | undefined, options: string[]): AnswerLetter | null {
  if (!raw) return null
  const trimmed = raw.trim()
  const letter = trimmed.match(/^\(?([A-Da-d])(?:[).:\s]|$)/)?.[1]?.toUpperCase()
  if (letter && LETTERS.includes(letter as AnswerLetter)) return letter as AnswerLetter
  // Some models return the answer text instead of the letter.
  const idx = options.findIndex((o) => o.toLowerCase() === stripOptionPrefix(trimmed).toLowerCase())
  return idx >= 0 ? LETTERS[idx] : null
}

/** Returns a clean question, or null if the input can't be trusted. */
export function normalizeQuestion(input: unknown, fallbackDifficulty: QuestionDifficulty = 'medium'): Question | null {
  const parsed = rawQuestionSchema.safeParse(input)
  if (!parsed.success) return null
  const q = parsed.data

  const question = q.question.trim()
  const options = q.options.map((o) => stripOptionPrefix(String(o)))
  if (question.length < 8 || question.length > 1200) return null
  if (options.length !== 4 || options.some((o) => o.length === 0 || o.length > 300)) return null
  if (new Set(options.map((o) => o.toLowerCase())).size !== 4) return null

  const correctAnswer = resolveAnswer(q.correctAnswer ?? q.correct_answer ?? q.answer, options)
  if (!correctAnswer) return null

  const difficulty = (['easy', 'medium', 'hard'] as const).includes(q.difficulty.toLowerCase() as QuestionDifficulty)
    ? (q.difficulty.toLowerCase() as QuestionDifficulty)
    : fallbackDifficulty

  return {
    question,
    options: options as Question['options'],
    correctAnswer,
    explanation: q.explanation.trim().slice(0, 2000),
    topic: (q.topic.trim() || 'General').slice(0, 80),
    difficulty,
  }
}

export function questionKey(q: Pick<Question, 'question'>): string {
  return q.question
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/**
 * Extracts the question array from a model response. Accepts a bare array,
 * `{ "questions": [...] }`, or JSON wrapped in markdown fences.
 */
export function extractQuestionArray(text: string): unknown[] {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim()
  const candidates = [cleaned]
  const start = cleaned.search(/[[{]/)
  if (start > 0) candidates.push(cleaned.slice(start))

  for (const candidate of candidates) {
    try {
      const value: unknown = JSON.parse(candidate)
      if (Array.isArray(value)) return value
      if (value && typeof value === 'object') {
        const obj = value as Record<string, unknown>
        const arr = obj.questions ?? Object.values(obj).find(Array.isArray)
        if (Array.isArray(arr)) return arr
      }
    } catch {
      // try the next candidate
    }
  }

  // Truncated output: salvage every complete object in the array.
  const objects: unknown[] = []
  const re = /\{[^{}]*"question"[^{}]*\[[^\]]*\][^{}]*\}/g
  for (const match of cleaned.matchAll(re)) {
    try {
      objects.push(JSON.parse(match[0]))
    } catch {
      // skip malformed fragment
    }
  }
  return objects
}
