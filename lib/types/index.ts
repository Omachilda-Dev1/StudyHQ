/**
 * Type definitions for StudyHQ
 */

export interface UserProfile {
  id: string
  full_name: string | null
  level: string | null
  exam_board: string | null
  subjects: string[] | null
  school_id: string | null
  avatar_url: string | null
  daily_streak: number
  total_xp: number
  created_at: string
  updated_at: string
}

export interface Question {
  question: string
  options: string[]
  correctAnswer: string
  explanation: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface TestSession {
  id: string
  user_id: string
  subject: string
  exam_board: string
  level: string
  question_count: number
  correct_count: number
  score_percentage: number
  time_taken_seconds: number | null
  difficulty: string
  session_type: 'practice' | 'timed' | 'group'
  completed_at: string
  created_at: string
}

export interface TestAnswer {
  id: string
  session_id: string
  question_text: string
  options: string[]
  user_answer: string | null
  correct_answer: string
  is_correct: boolean
  topic: string
  difficulty: string
  explanation: string
  time_spent_seconds: number
  created_at: string
}

export interface StudyRoom {
  id: string
  room_code: string
  creator_id: string
  subject: string
  exam_board: string
  level: string
  question_count: number
  timer_minutes: number
  difficulty: string
  status: 'waiting' | 'active' | 'completed'
  questions: Question[] | null
  started_at: string | null
  completed_at: string | null
  created_at: string
}

export interface RoomMember {
  id: string
  room_id: string
  user_id: string
  session_id: string | null
  joined_at: string
  score: number | null
  rank: number | null
  profile?: UserProfile
}

export interface BookmarkedQuestion {
  id: string
  user_id: string
  question_text: string
  options: string[]
  correct_answer: string
  explanation: string
  subject: string
  topic: string
  created_at: string
}

export interface UserAchievement {
  id: string
  user_id: string
  achievement_code: string
  unlocked_at: string
}

export interface Achievement {
  code: string
  name: string
  description: string
  icon: string
  requirement: string
}

export interface Subscription {
  id: string
  user_id: string
  plan_type: 'free' | 'student' | 'pro'
  status: 'active' | 'cancelled' | 'expired'
  paystack_subscription_code: string | null
  paystack_customer_code: string | null
  amount: number | null
  started_at: string
  expires_at: string | null
  created_at: string
}

export interface TopicStats {
  topic: string
  correct: number
  total: number
  percentage: number
}

export interface SessionResults {
  sessionId: string
  correctCount: number
  totalQuestions: number
  scorePercentage: number
  timeTakenSeconds: number
  topicStats: TopicStats[]
  xpEarned: number
}

export interface PlanFeatures {
  name: string
  price: number
  currency: string
  interval: 'month' | 'year'
  features: {
    testsPerDay: number | 'unlimited'
    questionsPerTest: number
    groupStudyRooms: boolean
    aiAssistant: number | 'unlimited'
    emailReports: boolean
    analytics: 'basic' | 'full' | 'advanced'
    internationalExams: boolean
    downloadQuestions: boolean
    parentDashboard: boolean
    ads: boolean
  }
}
