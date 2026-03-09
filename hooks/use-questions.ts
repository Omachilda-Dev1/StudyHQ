import { useState } from 'react'
import { Question } from '@/lib/types'

interface GenerateQuestionsParams {
  subject: string
  level: string
  examBoard: string
  topic?: string
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed'
  count: number
}

interface GenerateQuestionsResult {
  questions: Question[]
  cached: boolean
  tokensUsed: {
    input: number
    output: number
  }
}

export function useQuestions() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateQuestions = async (
    params: GenerateQuestionsParams
  ): Promise<GenerateQuestionsResult | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/questions/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate questions')
      }

      return data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }

  const explainQuestion = async (
    question: string,
    correctAnswer: string
  ): Promise<string | null> => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/questions/explain', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question, correctAnswer }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get explanation')
      }

      return data.explanation
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    generateQuestions,
    explainQuestion,
    loading,
    error,
  }
}
