import { describe, expect, it } from 'vitest'
import {
  contactSchema,
  createSessionSchema,
  joinRoomSchema,
  parentLinkSchema,
  safeNextPath,
  tutorSchema,
} from '@/lib/validation'
import { publicName, initials, firstName } from '@/lib/names'
import { QUESTION_BANK } from '@/lib/ai/question-bank'
import { isSubject } from '@/lib/constants/exams'

describe('safeNextPath', () => {
  it.each([
    ['/practice', '/practice'],
    ['/arena/ABC123?x=1', '/arena/ABC123?x=1'],
    [null, '/dashboard'],
    ['https://evil.com', '/dashboard'],
    ['//evil.com', '/dashboard'],
    ['/\\evil.com', '/dashboard'],
    ['javascript:alert(1)', '/dashboard'],
  ])('%s → %s', (input, expected) => {
    expect(safeNextPath(input)).toBe(expected)
  })
})

describe('createSessionSchema', () => {
  const base = { subject: 'biology', examBoard: 'waec', difficulty: 'mixed', count: 20, mode: 'exam' }
  it('accepts a valid request and drops an empty topic', () => {
    expect(createSessionSchema.parse({ ...base, topic: '  ' }).topic).toBeUndefined()
  })
  it('rejects unknown subjects and out-of-range counts', () => {
    expect(createSessionSchema.safeParse({ ...base, subject: 'astrology' }).success).toBe(false)
    expect(createSessionSchema.safeParse({ ...base, count: 500 }).success).toBe(false)
    expect(createSessionSchema.safeParse({ ...base, count: 2 }).success).toBe(false)
  })
})

describe('codes', () => {
  it('normalises room codes', () => {
    expect(joinRoomSchema.parse({ code: ' abc234 ' }).code).toBe('ABC234')
    expect(joinRoomSchema.safeParse({ code: 'ABC-23' }).success).toBe(false)
  })
  it('validates parent codes', () => {
    expect(parentLinkSchema.parse({ code: 'abcd2345' }).code).toBe('ABCD2345')
    expect(parentLinkSchema.safeParse({ code: 'short' }).success).toBe(false)
  })
})

describe('tutorSchema', () => {
  it('requires the last turn to come from the student', () => {
    expect(
      tutorSchema.safeParse({
        messages: [
          { role: 'user', content: 'hi' },
          { role: 'assistant', content: 'hello' },
        ],
      }).success,
    ).toBe(false)
    expect(tutorSchema.safeParse({ messages: [{ role: 'user', content: 'Explain osmosis' }] }).success).toBe(true)
  })
})

describe('contactSchema', () => {
  it('rejects filled honeypot and short messages', () => {
    const base = { name: 'Ada', email: 'ada@example.com', subject: 'Hi', message: 'This is a real message.' }
    expect(contactSchema.safeParse(base).success).toBe(true)
    expect(contactSchema.safeParse({ ...base, website: 'spam.com' }).success).toBe(false)
    expect(contactSchema.safeParse({ ...base, message: 'hey' }).success).toBe(false)
  })
})

describe('names', () => {
  it('shortens public names', () => {
    expect(publicName('Chioma Okafor Ada')).toBe('Chioma O.')
    expect(publicName('Tunde')).toBe('Tunde')
    expect(publicName('  ')).toBe('Student')
    expect(initials('chioma okafor')).toBe('CO')
    expect(firstName(null, 'ada@example.com')).toBe('ada')
  })
})

describe('question bank keys', () => {
  it('uses real subject slugs', () => {
    for (const key of Object.keys(QUESTION_BANK)) expect(isSubject(key), key).toBe(true)
  })
})
