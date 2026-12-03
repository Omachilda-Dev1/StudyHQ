/**
 * Row types for the tables in supabase/migrations.
 * Regenerate with `npm run db:types` if you use the Supabase CLI; these
 * hand-written types mirror the migration and are used throughout the app.
 */

export type Role = 'student' | 'parent'
export type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed'
export type QuestionDifficulty = Exclude<Difficulty, 'mixed'>
export type TestMode = 'practice' | 'exam'
export type SessionStatus = 'in_progress' | 'completed'
export type QuestionSource = 'ai' | 'cache' | 'bank' | 'past' | 'mixed'
export type QuestionOriginKind = 'ai' | 'cache' | 'bank' | 'past'
export type RoomStatus = 'waiting' | 'active' | 'completed'
export type AnswerLetter = 'A' | 'B' | 'C' | 'D'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: Role
  level: string | null
  exam_board: string | null
  subjects: string[]
  total_xp: number
  daily_streak: number
  longest_streak: number
  last_active_date: string | null
  parent_code: string
  created_at: string
  updated_at: string
}

export interface TestSession {
  id: string
  user_id: string
  room_id: string | null
  subject: string
  exam_board: string
  level: string | null
  topic: string | null
  difficulty: Difficulty
  mode: TestMode
  question_count: number
  answered_count: number
  correct_count: number
  score_percentage: number | null
  xp_earned: number
  time_limit_seconds: number | null
  time_taken_seconds: number | null
  status: SessionStatus
  source: QuestionSource
  started_at: string
  deadline_at: string | null
  completed_at: string | null
  created_at: string
}

export interface TestQuestionRow {
  id: string
  session_id: string
  position: number
  question: string
  options: string[]
  correct_answer: AnswerLetter
  explanation: string
  topic: string
  difficulty: QuestionDifficulty
  user_answer: AnswerLetter | null
  is_correct: boolean | null
  answered_at: string | null
  source: QuestionOriginKind
  exam_type: string | null
  exam_year: number | null
  external_id: string | null
}

export interface StudyRoom {
  id: string
  code: string
  creator_id: string
  subject: string
  exam_board: string
  level: string | null
  topic: string | null
  difficulty: Difficulty
  question_count: number
  time_limit_seconds: number
  status: RoomStatus
  source: QuestionSource
  started_at: string | null
  ends_at: string | null
  created_at: string
}

export interface RoomMember {
  room_id: string
  user_id: string
  session_id: string | null
  joined_at: string
}

export interface LeaderboardRow {
  rank: number
  user_id: string
  display_name: string
  xp: number
  tests: number
  avg_score: number
}
