import { describe, expect, it } from 'vitest'
import {
  calculateXp,
  effectiveStreak,
  formatClock,
  formatDuration,
  gradeFor,
  lagosDate,
  scorePercentage,
  topicBreakdown,
  type GradableQuestion,
} from '@/lib/scoring'

const q = (over: Partial<GradableQuestion>): GradableQuestion => ({
  topic: 'Algebra',
  difficulty: 'medium',
  user_answer: 'A',
  correct_answer: 'A',
  ...over,
})

describe('scorePercentage', () => {
  it('rounds to one decimal place', () => {
    expect(scorePercentage(2, 3)).toBe(66.7)
    expect(scorePercentage(10, 10)).toBe(100)
  })
  it('handles empty tests', () => {
    expect(scorePercentage(0, 0)).toBe(0)
  })
})

describe('calculateXp', () => {
  it('weights correct answers by difficulty and adds a completion bonus', () => {
    const xp = calculateXp([
      q({ difficulty: 'easy' }),
      q({ difficulty: 'medium' }),
      q({ difficulty: 'hard' }),
      q({ user_answer: 'B' }),
    ])
    expect(xp).toBe(10 + 15 + 20 + 20)
  })
  it('gives no completion bonus and no XP for skipped questions', () => {
    expect(calculateXp([q({ user_answer: null }), q({})])).toBe(15)
  })
  it('never rewards an empty test', () => {
    expect(calculateXp([])).toBe(0)
    expect(calculateXp([q({ user_answer: null })])).toBe(0)
  })
})

describe('topicBreakdown', () => {
  it('groups by topic and sorts weakest first', () => {
    const stats = topicBreakdown([
      q({ topic: 'Algebra' }),
      q({ topic: 'Algebra', user_answer: 'C' }),
      q({ topic: 'Geometry' }),
      q({ topic: 'Geometry' }),
      q({ topic: '  ', user_answer: null }),
    ])
    expect(stats).toEqual([
      { topic: 'General', correct: 0, total: 1, percentage: 0 },
      { topic: 'Algebra', correct: 1, total: 2, percentage: 50 },
      { topic: 'Geometry', correct: 2, total: 2, percentage: 100 },
    ])
  })
})

describe('gradeFor', () => {
  it('maps to WAEC bands', () => {
    expect(gradeFor(80).letter).toBe('A1')
    expect(gradeFor(72).letter).toBe('B2')
    expect(gradeFor(55).label).toBe('Credit')
    expect(gradeFor(39).letter).toBe('F9')
  })
})

describe('streaks', () => {
  // 2026-03-10 23:30 UTC is already 2026-03-11 in Lagos (UTC+1).
  const lateNightUtc = new Date('2026-03-10T23:30:00Z')

  it('uses the Lagos calendar day', () => {
    expect(lagosDate(lateNightUtc)).toBe('2026-03-11')
  })
  it('keeps a streak active today and yesterday', () => {
    expect(effectiveStreak(4, '2026-03-11', lateNightUtc)).toBe(4)
    expect(effectiveStreak(4, '2026-03-10', lateNightUtc)).toBe(4)
  })
  it('shows a lapsed streak as zero', () => {
    expect(effectiveStreak(4, '2026-03-09', lateNightUtc)).toBe(0)
    expect(effectiveStreak(4, null, lateNightUtc)).toBe(0)
  })
})

describe('formatting', () => {
  it('formats durations and clocks', () => {
    expect(formatDuration(59)).toBe('59s')
    expect(formatDuration(125)).toBe('2m 05s')
    expect(formatDuration(3720)).toBe('1h 2m')
    expect(formatDuration(null)).toBe('—')
    expect(formatClock(605)).toBe('10:05')
    expect(formatClock(-3)).toBe('0:00')
  })
})
