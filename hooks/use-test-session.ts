import { useState } from 'react'
import { SessionResults } from '@/lib/types'

interface CreateSessionParams {
  subject: string
  examBoard: string
  level: string
  questionCount: number
  difficulty: string
  sessionType?: 'practice' | 'timed' | 'group'
}

interface SubmitAnswersParams {
  sessionId: string
  answers: Array<{
    questionText: string
    options: string[]
    userAnswer: string | null
    correctAnswer: string
    topic: string
    difficulty: string
    explanation: string
    timeSpentSeconds?: number
  }>
  timeTakenSeconds: number
}

export function useTestSession() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createSession = async (params: CreateSessionParams) => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/sessions/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create session')
      }

      return data.session
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const submitAnswers = async (
    params: SubmitAnswersParams
  ): Promise<SessionResults | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/sessions/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit answers')
      }

      return data.results
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    createSession,
    submitAnswers,
    loading,
    error,
  }
}
