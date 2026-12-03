import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { ApiError } from '@/lib/api'
import { logger } from '@/lib/logger'
import { calculateXp, scorePercentage } from '@/lib/scoring'
import { SECONDS_PER_QUESTION } from '@/lib/constants/exams'
import { serverEnv } from '@/lib/env'
import { pastExamLabel } from '@/lib/past-questions/map'
import type { Question } from '@/lib/ai/normalize'
import type {
  AnswerLetter,
  Difficulty,
  QuestionSource,
  TestMode,
  TestQuestionRow,
  TestSession,
} from '@/lib/supabase/types'

/** Grace period for network latency when an exam deadline passes. */
const DEADLINE_GRACE_MS = 5_000

export interface ClientQuestion {
  position: number
  question: string
  options: string[]
  topic: string
  difficulty: string
  userAnswer: AnswerLetter | null
  /** Present only once the answer may be revealed. */
  correctAnswer?: AnswerLetter
  explanation?: string
  isCorrect?: boolean
  /** Set for real past questions, e.g. { exam: 'JAMB', year: 2019 }. */
  pastPaper?: { exam: string; year: number | null }
  /** True for built-in sample questions used when no live source was available. */
  sample?: boolean
}

export interface ClientSession {
  id: string
  subject: string
  examBoard: string
  level: string | null
  topic: string | null
  difficulty: Difficulty
  mode: TestMode
  status: TestSession['status']
  source: QuestionSource
  questionCount: number
  roomId: string | null
  startedAt: string
  deadlineAt: string | null
  serverNow: string
  /** Credit line required by the past-questions provider, when any are shown. */
  attribution: { text: string; href: string } | null
  questions: ClientQuestion[]
}

export interface NewSessionInput {
  subject: string
  examBoard: string
  level?: string | null
  topic?: string | null
  difficulty: Difficulty
  mode: TestMode
  questions: Question[]
  source: QuestionSource
  roomId?: string
  /** Absolute deadline (rooms share one); otherwise derived from the mode. */
  deadlineAt?: string
  timeLimitSeconds?: number
}

export async function createSession(userId: string, input: NewSessionInput): Promise<string> {
  const admin = createAdminClient()
  const now = new Date()
  const timeLimit =
    input.timeLimitSeconds ?? (input.mode === 'exam' ? input.questions.length * SECONDS_PER_QUESTION : null)
  const deadline = input.deadlineAt ?? (timeLimit ? new Date(now.getTime() + timeLimit * 1000).toISOString() : null)

  const { data: session, error } = await admin
    .from('test_sessions')
    .insert({
      user_id: userId,
      room_id: input.roomId ?? null,
      subject: input.subject,
      exam_board: input.examBoard,
      level: input.level ?? null,
      topic: input.topic ?? null,
      difficulty: input.difficulty,
      mode: input.mode,
      question_count: input.questions.length,
      time_limit_seconds: timeLimit,
      source: input.source,
      started_at: now.toISOString(),
      deadline_at: deadline,
    })
    .select('id')
    .single()
  if (error || !session) throw error ?? new Error('Session insert returned no row')

  const { error: qError } = await admin.from('test_questions').insert(
    input.questions.map((q, position) => ({
      session_id: session.id,
      position,
      question: q.question,
      options: q.options,
      correct_answer: q.correctAnswer,
      explanation: q.explanation,
      topic: q.topic,
      difficulty: q.difficulty,
      source: q.origin?.kind ?? 'ai',
      exam_type: q.origin?.examType ?? null,
      exam_year: q.origin?.year ?? null,
      external_id: q.origin?.externalId ?? null,
    })),
  )
  if (qError) {
    await admin.from('test_sessions').delete().eq('id', session.id)
    throw qError
  }

  return session.id as string
}

async function loadOwnedSession(userId: string, sessionId: string) {
  const admin = createAdminClient()
  const { data, error } = await admin.from('test_sessions').select('*').eq('id', sessionId).maybeSingle()
  if (error) throw error
  // Same response for "missing" and "not yours" so IDs can't be probed.
  if (!data || data.user_id !== userId) throw new ApiError(404, 'Test not found.')
  return data as TestSession
}

async function loadQuestions(sessionId: string) {
  const { data, error } = await createAdminClient()
    .from('test_questions')
    .select('*')
    .eq('session_id', sessionId)
    .order('position')
  if (error) throw error
  return (data ?? []) as TestQuestionRow[]
}

function isExpired(session: TestSession, now = Date.now()) {
  return Boolean(session.deadline_at) && now > Date.parse(session.deadline_at!) + DEADLINE_GRACE_MS
}

function toClientQuestion(q: TestQuestionRow, reveal: boolean): ClientQuestion {
  const base: ClientQuestion = {
    position: q.position,
    question: q.question,
    options: q.options,
    topic: q.topic,
    difficulty: q.difficulty,
    userAnswer: q.user_answer,
    ...(q.source === 'past' ? { pastPaper: { exam: pastExamLabel(q.exam_type ?? undefined), year: q.exam_year } } : {}),
    ...(q.source === 'bank' ? { sample: true } : {}),
  }
  if (!reveal) return base
  return { ...base, correctAnswer: q.correct_answer, explanation: q.explanation, isCorrect: q.is_correct ?? false }
}

export function toClientSession(session: TestSession, questions: TestQuestionRow[]): ClientSession {
  const completed = session.status === 'completed'
  return {
    id: session.id,
    subject: session.subject,
    examBoard: session.exam_board,
    level: session.level,
    topic: session.topic,
    difficulty: session.difficulty,
    mode: session.mode,
    status: session.status,
    source: session.source,
    questionCount: session.question_count,
    roomId: session.room_id,
    startedAt: session.started_at,
    deadlineAt: session.deadline_at,
    serverNow: new Date().toISOString(),
    attribution:
      questions.some((q) => q.source === 'past') && serverEnv().ALOC_ATTRIBUTION === 'true'
        ? { text: 'Past questions powered by ALOC API', href: 'https://aloc.com.ng' }
        : null,
    questions: questions.map((q) =>
      toClientQuestion(q, completed || (session.mode === 'practice' && q.user_answer !== null)),
    ),
  }
}

/** Loads a session for its owner, finalising it first if its deadline has passed. */
export async function getClientSession(userId: string, sessionId: string): Promise<ClientSession> {
  let session = await loadOwnedSession(userId, sessionId)
  if (session.status === 'in_progress' && isExpired(session)) {
    session = await finalizeSession(session)
  }
  return toClientSession(session, await loadQuestions(sessionId))
}

export async function answerQuestion(userId: string, sessionId: string, position: number, answer: AnswerLetter) {
  const admin = createAdminClient()
  const session = await loadOwnedSession(userId, sessionId)

  if (session.status !== 'in_progress') throw new ApiError(409, 'This test has already been submitted.', 'completed')
  if (isExpired(session)) {
    await finalizeSession(session)
    throw new ApiError(409, "Time's up — your test has been submitted.", 'expired')
  }

  const { data: row, error } = await admin
    .from('test_questions')
    .select('*')
    .eq('session_id', sessionId)
    .eq('position', position)
    .maybeSingle()
  if (error) throw error
  if (!row) throw new ApiError(404, 'Question not found.')
  const question = row as TestQuestionRow

  const isCorrect = question.correct_answer === answer

  if (session.mode === 'practice') {
    // Practice answers lock on first submit, since the answer is revealed immediately.
    const { data: updated, error: upError } = await admin
      .from('test_questions')
      .update({ user_answer: answer, is_correct: isCorrect, answered_at: new Date().toISOString() })
      .eq('id', question.id)
      .is('user_answer', null)
      .select('*')
      .maybeSingle()
    if (upError) throw upError
    const final = (updated ?? question) as TestQuestionRow
    return toClientQuestion(final, true)
  }

  const { error: upError } = await admin
    .from('test_questions')
    .update({ user_answer: answer, is_correct: isCorrect, answered_at: new Date().toISOString() })
    .eq('id', question.id)
  if (upError) throw upError
  return toClientQuestion({ ...question, user_answer: answer }, false)
}

/**
 * Grades and closes a session exactly once (the status guard makes concurrent
 * submits safe), then awards XP and updates the streak.
 */
export async function finalizeSession(session: TestSession): Promise<TestSession> {
  const admin = createAdminClient()
  const questions = await loadQuestions(session.id)

  const correct = questions.filter((q) => q.user_answer !== null && q.user_answer === q.correct_answer).length
  const answered = questions.filter((q) => q.user_answer !== null).length
  const xp = calculateXp(questions)
  const now = Date.now()
  const elapsed = Math.round((now - Date.parse(session.started_at)) / 1000)
  const timeTaken = session.time_limit_seconds ? Math.min(elapsed, session.time_limit_seconds) : elapsed

  const { data: updated, error } = await admin
    .from('test_sessions')
    .update({
      status: 'completed',
      answered_count: answered,
      correct_count: correct,
      score_percentage: scorePercentage(correct, questions.length),
      xp_earned: xp,
      time_taken_seconds: timeTaken,
      completed_at: new Date(now).toISOString(),
    })
    .eq('id', session.id)
    .eq('status', 'in_progress')
    .select('*')
    .maybeSingle()
  if (error) throw error

  if (!updated) {
    // Another request finalised it first.
    const { data: current } = await admin.from('test_sessions').select('*').eq('id', session.id).single()
    return current as TestSession
  }

  const { error: progressError } = await admin.rpc('award_progress', { p_user: session.user_id, p_xp: xp })
  if (progressError) logger.error('progress.award_failed', { sessionId: session.id, error: progressError.message })

  return updated as TestSession
}

export async function submitSession(userId: string, sessionId: string) {
  const session = await loadOwnedSession(userId, sessionId)
  if (session.status === 'completed') return session
  return finalizeSession(session)
}
