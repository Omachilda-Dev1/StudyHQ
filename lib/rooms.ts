import 'server-only'
import { randomInt } from 'node:crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import { ApiError } from '@/lib/api'
import { logger } from '@/lib/logger'
import { publicName } from '@/lib/names'
import { getQuestions, cacheQuestions, type SourcePreference } from '@/lib/ai/questions'
import { normalizeQuestion, type Question } from '@/lib/ai/normalize'
import { createSession, finalizeSession } from '@/lib/sessions'
import type { Difficulty, StudyRoom, TestSession } from '@/lib/supabase/types'

export const MAX_ROOM_MEMBERS = 50
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

function newCode() {
  return Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')
}

export interface CreateRoomInput {
  subject: string
  examBoard: string
  topic?: string
  difficulty: Difficulty
  count: number
  minutes: number
  source?: SourcePreference
  year?: number
}

export async function createRoom(userId: string, input: CreateRoomInput) {
  const admin = createAdminClient()
  const req = {
    subject: input.subject,
    examBoard: input.examBoard,
    topic: input.topic,
    difficulty: input.difficulty,
    count: input.count,
    preference: input.source ?? 'mixed',
    year: input.year,
  }
  const set = await getQuestions(req)
  if (set.questions.length < 5) {
    throw new ApiError(
      503,
      "We couldn't prepare enough questions for this room. Try another subject or try again shortly.",
    )
  }

  let room: StudyRoom | null = null
  for (let attempt = 0; attempt < 5 && !room; attempt++) {
    const { data, error } = await admin
      .from('study_rooms')
      .insert({
        code: newCode(),
        creator_id: userId,
        subject: input.subject,
        exam_board: input.examBoard,
        topic: input.topic ?? null,
        difficulty: input.difficulty,
        question_count: set.questions.length,
        time_limit_seconds: input.minutes * 60,
        source: set.source,
      })
      .select('*')
      .single()
    if (!error) room = data as StudyRoom
    else if (error.code !== '23505') throw error // retry only on code collision
  }
  if (!room) throw new Error('Could not allocate a unique room code')

  const [{ error: qErr }, { error: mErr }] = await Promise.all([
    admin.from('room_questions').insert({ room_id: room.id, questions: set.questions }),
    admin.from('room_members').insert({ room_id: room.id, user_id: userId }),
  ])
  if (qErr || mErr) {
    await admin.from('study_rooms').delete().eq('id', room.id)
    throw qErr ?? mErr
  }

  return { room, generated: set.generated, request: req }
}

export { cacheQuestions }

async function roomByCode(code: string) {
  const { data, error } = await createAdminClient().from('study_rooms').select('*').eq('code', code).maybeSingle()
  if (error) throw error
  if (!data) throw new ApiError(404, 'No room with that code. Check it and try again.')
  return data as StudyRoom
}

export async function joinRoom(userId: string, code: string) {
  const admin = createAdminClient()
  const room = await roomByCode(code)

  const { data: existing } = await admin
    .from('room_members')
    .select('user_id')
    .eq('room_id', room.id)
    .eq('user_id', userId)
    .maybeSingle()
  if (existing) return room

  if (room.status !== 'waiting') throw new ApiError(409, 'This room has already started.')

  const { count } = await admin.from('room_members').select('*', { count: 'exact', head: true }).eq('room_id', room.id)
  if ((count ?? 0) >= MAX_ROOM_MEMBERS) throw new ApiError(409, 'This room is full.')

  const { error } = await admin.from('room_members').insert({ room_id: room.id, user_id: userId })
  if (error && error.code !== '23505') throw error
  return room
}

export async function leaveRoom(userId: string, code: string) {
  const admin = createAdminClient()
  const room = await roomByCode(code)
  if (room.status !== 'waiting') throw new ApiError(409, 'You can only leave a room before it starts.')
  if (room.creator_id === userId) {
    await admin.from('study_rooms').delete().eq('id', room.id)
    return { closed: true }
  }
  await admin.from('room_members').delete().eq('room_id', room.id).eq('user_id', userId)
  return { closed: false }
}

export async function startRoom(userId: string, code: string) {
  const admin = createAdminClient()
  const room = await roomByCode(code)
  if (room.creator_id !== userId) throw new ApiError(403, 'Only the host can start this room.')
  if (room.status !== 'waiting') throw new ApiError(409, 'This room has already started.')

  const startedAt = new Date()
  const endsAt = new Date(startedAt.getTime() + room.time_limit_seconds * 1000)

  // Conditional update: only one start request can win.
  const { data: started, error } = await admin
    .from('study_rooms')
    .update({ status: 'active', started_at: startedAt.toISOString(), ends_at: endsAt.toISOString() })
    .eq('id', room.id)
    .eq('status', 'waiting')
    .select('*')
    .maybeSingle()
  if (error) throw error
  if (!started) throw new ApiError(409, 'This room has already started.')

  const [{ data: qRow, error: qErr }, { data: members, error: mErr }] = await Promise.all([
    admin.from('room_questions').select('questions').eq('room_id', room.id).single(),
    admin.from('room_members').select('user_id').eq('room_id', room.id),
  ])
  if (qErr || mErr) throw qErr ?? mErr

  const questions = ((qRow?.questions as unknown[]) ?? [])
    .map((raw) => {
      const q = normalizeQuestion(raw)
      const origin = (raw as { origin?: Question['origin'] }).origin
      return q && origin ? { ...q, origin } : q
    })
    .filter((q): q is Question => q !== null)

  await Promise.all(
    (members ?? []).map(async (m) => {
      const sessionId = await createSession(m.user_id as string, {
        subject: room.subject,
        examBoard: room.exam_board,
        level: room.level,
        topic: room.topic,
        difficulty: room.difficulty,
        mode: 'exam',
        questions,
        source: room.source,
        roomId: room.id,
        deadlineAt: endsAt.toISOString(),
        timeLimitSeconds: room.time_limit_seconds,
      })
      await admin.from('room_members').update({ session_id: sessionId }).eq('room_id', room.id).eq('user_id', m.user_id)
    }),
  )

  // Each member now has their own copy; the shared answer key is no longer needed.
  await admin.from('room_questions').delete().eq('room_id', room.id)

  logger.info('room.started', { roomId: room.id, members: members?.length ?? 0 })
  return started as StudyRoom
}

export interface RoomMemberView {
  userId: string
  name: string
  isHost: boolean
  isYou: boolean
  finished: boolean
  score: number | null
  correct: number | null
  timeTakenSeconds: number | null
  rank: number | null
}

export interface RoomView {
  id: string
  code: string
  status: StudyRoom['status']
  subject: string
  examBoard: string
  topic: string | null
  difficulty: Difficulty
  questionCount: number
  timeLimitSeconds: number
  startedAt: string | null
  endsAt: string | null
  serverNow: string
  isHost: boolean
  mySessionId: string | null
  members: RoomMemberView[]
}

/** Room state for a member. Closes the room once time is up or everyone has finished. */
export async function getRoomView(userId: string, code: string): Promise<RoomView> {
  const admin = createAdminClient()
  let room = await roomByCode(code)

  const { data: memberRows, error } = await admin
    .from('room_members')
    .select('user_id, session_id, joined_at')
    .eq('room_id', room.id)
    .order('joined_at')
  if (error) throw error
  const members = memberRows ?? []
  if (!members.some((m) => m.user_id === userId)) throw new ApiError(403, 'Join this room to see it.', 'not_member')

  const userIds = members.map((m) => m.user_id as string)
  const sessionIds = members.map((m) => m.session_id).filter(Boolean) as string[]

  const [{ data: profiles }, { data: sessionRows }] = await Promise.all([
    admin.from('profiles').select('id, full_name').in('id', userIds),
    sessionIds.length
      ? admin.from('test_sessions').select('*').in('id', sessionIds)
      : Promise.resolve({ data: [] as TestSession[] }),
  ])
  let sessions = (sessionRows ?? []) as TestSession[]

  if (room.status === 'active') {
    const timeUp = room.ends_at && Date.now() > Date.parse(room.ends_at) + 5_000
    if (timeUp) {
      sessions = await Promise.all(sessions.map((s) => (s.status === 'in_progress' ? finalizeSession(s) : s)))
    }
    if (timeUp || (sessions.length > 0 && sessions.every((s) => s.status === 'completed'))) {
      await admin.from('study_rooms').update({ status: 'completed' }).eq('id', room.id).eq('status', 'active')
      room = { ...room, status: 'completed' }
    }
  }

  const names = new Map((profiles ?? []).map((p) => [p.id as string, publicName(p.full_name as string | null)]))
  const bySession = new Map(sessions.map((s) => [s.id, s]))

  const views: RoomMemberView[] = members.map((m) => {
    const s = m.session_id ? bySession.get(m.session_id as string) : undefined
    const finished = s?.status === 'completed'
    return {
      userId: m.user_id as string,
      name: names.get(m.user_id as string) ?? 'Student',
      isHost: m.user_id === room.creator_id,
      isYou: m.user_id === userId,
      finished,
      score: finished ? Number(s!.score_percentage ?? 0) : null,
      correct: finished ? s!.correct_count : null,
      timeTakenSeconds: finished ? s!.time_taken_seconds : null,
      rank: null,
    }
  })

  // Rank finished players: higher score first, then faster time.
  const ranked = views
    .filter((v) => v.finished)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || (a.timeTakenSeconds ?? 0) - (b.timeTakenSeconds ?? 0))
  ranked.forEach((v, i) => (v.rank = i + 1))
  views.sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity))

  return {
    id: room.id,
    code: room.code,
    status: room.status,
    subject: room.subject,
    examBoard: room.exam_board,
    topic: room.topic,
    difficulty: room.difficulty,
    questionCount: room.question_count,
    timeLimitSeconds: room.time_limit_seconds,
    startedAt: room.started_at,
    endsAt: room.ends_at,
    serverNow: new Date().toISOString(),
    isHost: room.creator_id === userId,
    mySessionId: (members.find((m) => m.user_id === userId)?.session_id as string | null) ?? null,
    members: views,
  }
}

export async function roomIdForCode(code: string) {
  return (await roomByCode(code)).id
}
