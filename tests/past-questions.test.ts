import { describe, expect, it } from 'vitest'
import {
  ALOC_EXAM_TYPES,
  ALOC_SUBJECTS,
  alocSubject,
  htmlToText,
  mapAlocQuestion,
  pastExamLabel,
  supportsPastQuestions,
  type AlocQuestion,
} from '@/lib/past-questions/map'
import { EXAM_BOARDS, isExamBoard, isSubject } from '@/lib/constants/exams'

// Shape documented at https://aloc.com.ng/docs/questions (GET /questions → data[]).
const sample: AlocQuestion = {
  id: '8c1f0d6e-1b2a-4c3d-9e8f-0a1b2c3d4e5f',
  text: '<p>If log<sub>2</sub>8 = x, find x.</p>',
  options: { a: '2', b: '3', c: '4', d: '8' },
  correctAnswer: 'b',
  examType: 'jamb',
  subject: 'mathematics',
  year: 2019,
}

describe('mapAlocQuestion', () => {
  it('maps a documented ALOC question', () => {
    expect(mapAlocQuestion(sample)).toEqual({
      question: 'If log₂8 = x, find x.',
      options: ['2', '3', '4', '8'],
      correctAnswer: 'B',
      explanation: '',
      topic: 'General',
      difficulty: 'medium',
      origin: { kind: 'past', examType: 'jamb', year: 2019, externalId: sample.id },
    })
  })

  it.each([
    ['a fifth option', { ...sample, options: { ...sample.options, e: '16' } }],
    ['a comprehension passage', { ...sample, hasPassage: true, section: 'Read the passage…' }],
    ['a diagram', { ...sample, text: 'In the diagram above, find the angle x.' }],
    ['an image in an option', { ...sample, options: { ...sample.options, c: '<img src="x.png">' } }],
    ['a missing option', { ...sample, options: { a: '1', b: '2', c: '3' } }],
    ['an answer outside A–D', { ...sample, correctAnswer: 'e' }],
    ['no text', { ...sample, text: undefined }],
  ])('skips questions with %s', (_label, raw) => {
    expect(mapAlocQuestion(raw as AlocQuestion)).toBeNull()
  })

  it('keeps an empty fifth option', () => {
    expect(mapAlocQuestion({ ...sample, options: { ...sample.options, e: '' } })).not.toBeNull()
  })

  it('tolerates a string year and drops nonsense years', () => {
    expect(mapAlocQuestion({ ...sample, year: '2015' })?.origin?.year).toBe(2015)
    expect(mapAlocQuestion({ ...sample, year: 0 })?.origin?.year).toBeUndefined()
  })
})

describe('htmlToText', () => {
  it('handles common markup and entities', () => {
    expect(htmlToText('x<sup>2</sup> &amp; y &lt; 3<br>next')).toBe('x² & y < 3\nnext')
    expect(htmlToText('H<sub>2</sub>SO<sub>4</sub>')).toBe('H₂SO₄')
    expect(htmlToText('e<sup>ab</sup>')).toBe('e^(ab)')
    expect(htmlToText('caf&#233;')).toBe('café')
  })
})

describe('exam and subject coverage', () => {
  it('maps only real exam boards, and JAMB/WAEC/NECO are covered', () => {
    for (const board of Object.keys(ALOC_EXAM_TYPES)) expect(isExamBoard(board), board).toBe(true)
    for (const board of ['jamb', 'waec', 'neco', 'post-utme']) expect(supportsPastQuestions(board)).toBe(true)
    expect(supportsPastQuestions('common-entrance')).toBe(false)
    expect(EXAM_BOARDS.length).toBeGreaterThan(Object.keys(ALOC_EXAM_TYPES).length)
  })

  it('maps only real subjects and allows overrides', () => {
    for (const s of Object.keys(ALOC_SUBJECTS)) expect(isSubject(s), s).toBe(true)
    expect(alocSubject('english-language')).toBe('english')
    expect(alocSubject('english-language', { 'english-language': 'english-language' })).toBe('english-language')
    expect(alocSubject('verbal-reasoning')).toBeNull()
  })

  it('labels exams for display', () => {
    expect(pastExamLabel('post_utme')).toBe('Post-UTME')
    expect(pastExamLabel('waec')).toBe('WAEC')
  })
})
