/**
 * Pure mapping between StudyHQ and the ALOC past-questions API (v1).
 * Kept free of server imports so it can be unit-tested.
 *
 * Docs: https://aloc.com.ng/docs/questions
 */

import { normalizeQuestion, type Question } from '@/lib/ai/normalize'

/** Our exam slugs → ALOC `examType`. Exams not listed have no past questions. */
export const ALOC_EXAM_TYPES: Record<string, string> = {
  jamb: 'jamb',
  waec: 'waec',
  neco: 'neco',
  gce: 'waec', // GCE is set by WAEC and follows the WASSCE syllabus
  'post-utme': 'post_utme',
}

/**
 * Our subject slugs → ALOC subject names. ALOC v1 doesn't publish a slug list;
 * these follow the names used across ALOC's API. Override any of them with
 * ALOC_SUBJECT_MAP (JSON) without a code change.
 */
export const ALOC_SUBJECTS: Record<string, string> = {
  'english-language': 'english',
  mathematics: 'mathematics',
  'civic-education': 'civiledu',
  biology: 'biology',
  chemistry: 'chemistry',
  physics: 'physics',
  'further-mathematics': 'further-mathematics',
  'agricultural-science': 'agriculture',
  'computer-studies': 'computer-studies',
  geography: 'geography',
  'literature-in-english': 'englishlit',
  government: 'government',
  history: 'history',
  'christian-religious-studies': 'crk',
  'islamic-studies': 'irk',
  economics: 'economics',
  commerce: 'commerce',
  'financial-accounting': 'accounting',
}

export function supportsPastQuestions(examBoard: string): boolean {
  return examBoard in ALOC_EXAM_TYPES
}

export function alocSubject(subject: string, overrides: Record<string, string> = {}): string | null {
  return overrides[subject] ?? ALOC_SUBJECTS[subject] ?? null
}

/** The documented shape of one item in `data` from GET /questions. */
export interface AlocQuestion {
  id?: string | number
  text?: string
  options?: Record<string, string | null | undefined>
  correctAnswer?: string
  examType?: string
  subject?: string
  year?: number | string
  hasPassage?: boolean
  section?: string | null
}

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
}

const SUPERSCRIPT: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  x: 'ˣ',
}
const SUBSCRIPT: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '=': '₌',
  '(': '₍',
  ')': '₎',
}

/** H<sub>2</sub>O → H₂O, x<sup>2</sup> → x²; falls back to ^(…) / _(…) when Unicode has no glyph. */
function script(text: string, table: Record<string, string>, marker: string): string {
  const chars = [...text.replace(/<[^>]+>/g, '').trim()]
  if (chars.length && chars.every((c) => c in table)) return chars.map((c) => table[c]).join('')
  return `${marker}(${chars.join('')})`
}

/** Past questions often contain light HTML (<p>, <br>, <sup>). Turn it into plain text. */
export function htmlToText(input: string): string {
  return input
    .replace(/<sup>(.*?)<\/sup>/gi, (_, t: string) => script(t, SUPERSCRIPT, '^'))
    .replace(/<sub>(.*?)<\/sub>/gi, (_, t: string) => script(t, SUBSCRIPT, '_'))
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>\s*<p[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|apos|nbsp);/g, (m) => ENTITIES[m] ?? m)
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Questions that depend on something we can't show (a figure or a passage) are skipped. */
const NEEDS_FIGURE =
  /<img|\b(diagram|figure|fig\.|graph|table|map|sketch|illustration)\s+(above|below|shown)|\bshown (above|below)\b|\bin the (diagram|figure|graph|table|map)\b/i

/**
 * Converts one ALOC question into a StudyHQ question, or null when it can't be
 * shown faithfully (5 options, needs a figure or passage, malformed).
 */
export function mapAlocQuestion(raw: AlocQuestion, topic?: string): Question | null {
  if (!raw || typeof raw.text !== 'string' || !raw.options || typeof raw.options !== 'object') return null
  if (raw.hasPassage || (raw.section && raw.section.trim())) return null
  if (NEEDS_FIGURE.test(raw.text)) return null

  const opts = raw.options
  if (typeof opts.e === 'string' && opts.e.trim()) return null // our tests use A–D only
  const options = (['a', 'b', 'c', 'd'] as const).map((k) => (typeof opts[k] === 'string' ? htmlToText(opts[k]!) : ''))
  if (options.some((o) => !o || /<img/i.test(o))) return null

  const answer = String(raw.correctAnswer ?? '')
    .trim()
    .toUpperCase()
  if (!['A', 'B', 'C', 'D'].includes(answer)) return null

  const year = Number(raw.year)
  const q = normalizeQuestion({
    question: htmlToText(raw.text),
    options,
    correctAnswer: answer,
    explanation: '',
    topic: topic || 'General',
    difficulty: 'medium',
  })
  if (!q) return null

  return {
    ...q,
    origin: {
      kind: 'past',
      examType: raw.examType,
      year: Number.isFinite(year) && year > 1900 ? year : undefined,
      externalId: raw.id != null ? String(raw.id) : undefined,
    },
  }
}

/** "jamb" → "JAMB", "post_utme" → "Post-UTME" (for labels on past questions). */
export function pastExamLabel(examType: string | undefined): string {
  switch (examType) {
    case 'jamb':
      return 'JAMB'
    case 'waec':
      return 'WAEC'
    case 'neco':
      return 'NECO'
    case 'post_utme':
      return 'Post-UTME'
    default:
      return examType ? examType.toUpperCase() : 'Past'
  }
}
