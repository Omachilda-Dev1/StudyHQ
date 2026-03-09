'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react'

// Mock questions data
const mockQuestions = [
  {
    id: 1,
    question: 'Which of the following is the powerhouse of the cell?',
    options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'],
    correct: 'Mitochondria',
  },
  {
    id: 2,
    question: 'What is the chemical formula for glucose?',
    options: ['C₆H₁₂O₆', 'C₅H₁₂O₅', 'C₆H₁₂O₅', 'C₇H₁₂O₆'],
    correct: 'C₆H₁₂O₆',
  },
  {
    id: 3,
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Mercury', 'Jupiter'],
    correct: 'Mars',
  },
  {
    id: 4,
    question: 'What is the square root of 144?',
    options: ['10', '11', '12', '13'],
    correct: '12',
  },
  {
    id: 5,
    question: 'Who wrote "Romeo and Juliet"?',
    options: ['Jane Austen', 'William Shakespeare', 'Mark Twain', 'Charles Dickens'],
    correct: 'William Shakespeare',
  },
]

export default function TestPage() {
  const router = useRouter()
  const params = useParams()
  const testId = params.testId as string

  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: string }>({})
  const [timeRemaining, setTimeRemaining] = useState(300) // 5 minutes
  const [submitted, setSubmitted] = useState(false)

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmitTest()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  const handleSelectAnswer = (option: string) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion]: option,
    }))
  }

  const handleNextQuestion = () => {
    if (currentQuestion < mockQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmitTest = () => {
    setSubmitted(true)
    // Calculate score and redirect to results
    const correct = Object.entries(selectedAnswers).filter(
      ([idx, answer]) => mockQuestions[parseInt(idx)].correct === answer
    ).length

    const score = Math.round((correct / mockQuestions.length) * 100)
    router.push(`/practice/results/${testId}?score=${score}&correct=${correct}&total=${mockQuestions.length}`)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const question = mockQuestions[currentQuestion]
  const isAnswered = selectedAnswers[currentQuestion] !== undefined

  return (
    <main className="min-h-screen bg-muted/20">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="text-muted-foreground">Question</span>
              <span className="text-foreground">{currentQuestion + 1}</span>
              <span className="text-muted-foreground">of {mockQuestions.length}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-lg font-semibold">
            <Clock className="w-5 h-5 text-accent" />
            <span className={timeRemaining < 60 ? 'text-red-600' : ''}>
              {formatTime(timeRemaining)}
            </span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Question Card */}
        <Card className="p-6 sm:p-8 mb-8">
          <h2 className="text-xl sm:text-2xl font-bold mb-8 leading-relaxed">
            {question.question}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {question.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectAnswer(option)}
                className={`w-full p-4 rounded-lg border-2 transition-all text-left font-medium ${
                  selectedAnswers[currentQuestion] === option
                    ? 'border-amber-500 bg-amber-500 text-black'
                    : 'border-border hover:border-amber-500/50 hover:bg-amber-500/10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedAnswers[currentQuestion] === option
                        ? 'border-black bg-black'
                        : 'border-muted-foreground'
                    }`}
                  >
                    {selectedAnswers[currentQuestion] === option && (
                      <div className="w-2 h-2 bg-amber-500 rounded-full" />
                    )}
                  </div>
                  <span className={selectedAnswers[currentQuestion] === option ? 'text-black' : ''}>
                    {option}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Navigation */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={handlePrevQuestion}
            disabled={currentQuestion === 0}
            className="flex-1 sm:flex-initial"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {currentQuestion < mockQuestions.length - 1 ? (
            <Button
              onClick={handleNextQuestion}
              disabled={!isAnswered}
              className="flex-1 sm:flex-initial sm:ml-auto bg-amber-500 hover:bg-amber-600 text-black"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmitTest}
              disabled={!isAnswered}
              className="flex-1 sm:flex-initial sm:ml-auto bg-amber-500 hover:bg-amber-600 text-black"
            >
              Submit Test
            </Button>
          )}
        </div>

        {/* Question Progress */}
        <div className="mt-8 pt-8 border-t">
          <p className="text-sm text-muted-foreground mb-4">
            Questions answered: {Object.keys(selectedAnswers).length} of {mockQuestions.length}
          </p>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500 transition-all"
              style={{ width: `${((Object.keys(selectedAnswers).length) / mockQuestions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
