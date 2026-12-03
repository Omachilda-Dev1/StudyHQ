import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * Exercises the ALOC client against a mocked API that returns the response
 * shape documented at https://aloc.com.ng/docs/questions.
 */

const ENV = {
  SUPABASE_SERVICE_ROLE_KEY: 'test',
  ALOC_API_KEY: 'aloc_test_key',
  ALOC_API_URL: 'https://aloc.example/api/v1',
}

function question(n: number, extra: Record<string, unknown> = {}) {
  return {
    id: `q-${n}`,
    text: `Past question number ${n}?`,
    options: { a: `A${n}`, b: `B${n}`, c: `C${n}`, d: `D${n}` },
    correctAnswer: 'c',
    examType: 'jamb',
    subject: 'physics',
    year: 2018,
    ...extra,
  }
}

function page(items: unknown[] | Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(status === 200 ? { data: items, pagination: { hasMore: true } } : items), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function load() {
  vi.resetModules()
  return import('@/lib/past-questions/aloc')
}

describe('fetchPastQuestions', () => {
  beforeEach(() => {
    for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v)
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('sends the key server-side with mapped filters and pages until it has enough', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(page(Array.from({ length: 10 }, (_, i) => question(i))))
      .mockResolvedValueOnce(page(Array.from({ length: 10 }, (_, i) => question(i + 10))))
    vi.stubGlobal('fetch', fetchMock)
    const { fetchPastQuestions } = await load()

    const out = await fetchPastQuestions(
      { subject: 'physics', examBoard: 'post-utme', year: 2018, count: 15 },
      new Set(),
    )

    expect(out).toHaveLength(15)
    expect(out[0]).toMatchObject({ correctAnswer: 'C', origin: { kind: 'past', year: 2018, externalId: 'q-0' } })
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    const u = new URL(url)
    expect(u.origin + u.pathname).toBe('https://aloc.example/api/v1/questions')
    expect(Object.fromEntries(u.searchParams)).toEqual({
      subject: 'physics',
      examType: 'post_utme',
      random: 'true',
      limit: '10',
      year: '2018',
    })
    expect((init.headers as Record<string, string>)['X-API-Key']).toBe('aloc_test_key')
  })

  it('skips duplicates and unusable questions, and stops when a page adds nothing new', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(page([question(1), question(1), question(2, { hasPassage: true }), question(3)]))
      .mockResolvedValueOnce(page([question(1), question(3)]))
    vi.stubGlobal('fetch', fetchMock)
    const { fetchPastQuestions } = await load()

    const out = await fetchPastQuestions({ subject: 'physics', examBoard: 'jamb', count: 20 }, new Set())

    expect(out.map((q) => q.origin?.externalId)).toEqual(['q-1', 'q-3'])
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('stops immediately on auth or quota errors and returns what it has', async () => {
    const fetchMock = vi.fn().mockResolvedValue(page({ error: 'quota_exceeded', message: 'Out of credits' }, 403))
    vi.stubGlobal('fetch', fetchMock)
    const { fetchPastQuestions } = await load()

    await expect(fetchPastQuestions({ subject: 'physics', examBoard: 'jamb', count: 40 }, new Set())).resolves.toEqual(
      [],
    )
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('survives network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')))
    const { fetchPastQuestions } = await load()
    await expect(fetchPastQuestions({ subject: 'physics', examBoard: 'jamb', count: 10 }, new Set())).resolves.toEqual(
      [],
    )
  })

  it('makes no request for unsupported exams or subjects, or without a key', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    let { fetchPastQuestions } = await load()
    await fetchPastQuestions({ subject: 'physics', examBoard: 'common-entrance', count: 10 }, new Set())
    await fetchPastQuestions({ subject: 'verbal-reasoning', examBoard: 'jamb', count: 10 }, new Set())

    vi.stubEnv('ALOC_API_KEY', '')
    ;({ fetchPastQuestions } = await load())
    await fetchPastQuestions({ subject: 'physics', examBoard: 'jamb', count: 10 }, new Set())

    expect(fetchMock).not.toHaveBeenCalled()
  })
})
