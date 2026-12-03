import { describe, expect, it } from 'vitest'
import { extractQuestionArray, normalizeQuestion, questionKey, stripOptionPrefix } from '@/lib/ai/normalize'
import { QUESTION_BANK } from '@/lib/ai/question-bank'

const good = {
  question: 'What is the SI unit of force?',
  options: ['A. Joule', 'B. Newton', 'C. Watt', 'D. Pascal'],
  correctAnswer: 'B',
  explanation: 'Force is measured in newtons.',
  topic: 'Mechanics',
  difficulty: 'easy',
}

describe('stripOptionPrefix', () => {
  it.each([
    ['A. Joule', 'Joule'],
    ['(b) Newton', 'Newton'],
    ['C) Watt', 'Watt'],
    ['d: Pascal', 'Pascal'],
    ['Ammonia', 'Ammonia'],
    ['A cell', 'A cell'],
  ])('%s → %s', (input, expected) => {
    expect(stripOptionPrefix(input)).toBe(expected)
  })
})

describe('normalizeQuestion', () => {
  it('cleans a well-formed question', () => {
    expect(normalizeQuestion(good)).toEqual({
      question: 'What is the SI unit of force?',
      options: ['Joule', 'Newton', 'Watt', 'Pascal'],
      correctAnswer: 'B',
      explanation: 'Force is measured in newtons.',
      topic: 'Mechanics',
      difficulty: 'easy',
    })
  })

  it('accepts answers given as option text or with punctuation', () => {
    expect(normalizeQuestion({ ...good, correctAnswer: 'Newton' })?.correctAnswer).toBe('B')
    expect(normalizeQuestion({ ...good, correctAnswer: 'b)' })?.correctAnswer).toBe('B')
    expect(normalizeQuestion({ ...good, correctAnswer: undefined, answer: 'B. Newton' })?.correctAnswer).toBe('B')
  })

  it('falls back for unknown difficulty', () => {
    expect(normalizeQuestion({ ...good, difficulty: 'extreme' }, 'hard')?.difficulty).toBe('hard')
  })

  it.each([
    ['three options', { ...good, options: ['A', 'B', 'C'] }],
    ['duplicate options', { ...good, options: ['Joule', 'Joule', 'Watt', 'Pascal'] }],
    ['missing answer', { ...good, correctAnswer: undefined }],
    ['answer outside A–D', { ...good, correctAnswer: 'E' }],
    ['answer text not among options', { ...good, correctAnswer: 'Kelvin' }],
    ['empty question', { ...good, question: '  ' }],
    ['not an object', 'hello'],
  ])('rejects %s', (_label, input) => {
    expect(normalizeQuestion(input)).toBeNull()
  })
})

describe('extractQuestionArray', () => {
  it('reads the {"questions": [...]} envelope', () => {
    expect(extractQuestionArray(JSON.stringify({ questions: [good] }))).toHaveLength(1)
  })
  it('reads a bare array inside markdown fences', () => {
    expect(extractQuestionArray('```json\n' + JSON.stringify([good, good]) + '\n```')).toHaveLength(2)
  })
  it('ignores leading prose', () => {
    expect(extractQuestionArray('Here you go:\n' + JSON.stringify([good]))).toHaveLength(1)
  })
  it('salvages complete objects from truncated output', () => {
    const truncated = JSON.stringify([good, good]).slice(0, -40)
    expect(extractQuestionArray(truncated)).toHaveLength(1)
  })
  it('returns nothing for garbage', () => {
    expect(extractQuestionArray('sorry, I cannot help')).toEqual([])
  })
})

describe('questionKey', () => {
  it('treats punctuation and case differences as duplicates', () => {
    expect(questionKey({ question: 'What is DNA?' })).toBe(questionKey({ question: 'what is  dna' }))
  })
})

describe('built-in question bank', () => {
  it('every bank question passes validation', () => {
    for (const [subject, questions] of Object.entries(QUESTION_BANK)) {
      for (const q of questions) {
        expect(normalizeQuestion(q), `${subject}: ${q.question}`).not.toBeNull()
      }
    }
  })
})
