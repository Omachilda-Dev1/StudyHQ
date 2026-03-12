'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Clock, ChevronLeft, ChevronRight } from 'lucide-react'

export default function TestPage() {
  const router = useRouter()
  const params = useParams()
  const testId = params.testId as string

  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: string }>({})
  const [confirmedAnswers, setConfirmedAnswers] = useState<{ [key: number]: boolean }>({}) // Track confirmed questions
  const [timeRemaining, setTimeRemaining] = useState(300) // 5 minutes
  const [submitted, setSubmitted] = useState(false)
  const [questions, setQuestions] = useState<any[]>([])

  // Load questions from sessionStorage
  useEffect(() => {
    const storedQuestions = sessionStorage.getItem(`test_${testId}`)
    if (storedQuestions) {
      try {
        const parsedQuestions = JSON.parse(storedQuestions)
        setQuestions(parsedQuestions)
      } catch (err) {
        console.error('Failed to parse questions:', err)
        // Use fallback questions
        setQuestions([
          {
            id: 1,
            question: 'Which of the following is the powerhouse of the cell?',
            options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'],
            correct: 'Mitochondria',
          },
        ])
      }
    } else {
      // Use fallback if no stored questions
      setQuestions([
        {
          id: 1,
          question: 'Which of the following is the powerhouse of the cell?',
          options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Endoplasmic Reticulum'],
          correct: 'Mitochondria',
        },
      ])
    }
  }, [testId])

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
    // Mark current question as confirmed before moving to next
    setConfirmedAnswers(prev => ({ ...prev, [currentQuestion]: true }))
    
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    }
  }

  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const handleSubmitTest = async () => {
    setSubmitted(true)
    
    // Calculate score with correct answer format
    const correct = Object.entries(selectedAnswers).filter(
      ([idx, answer]) => {
        const q = questions[parseInt(idx)]
        const correctAnswer = q.correctAnswer || q.correct
        return correctAnswer === answer
      }
    ).length

    const score = Math.round((correct / questions.length) * 100)
    
    // Prepare test results
    const testResults = {
      score,
      correct,
      total: questions.length,
      questions: questions.map((q, idx) => ({
        question: q.question,
        topic: q.topic || 'General',
        userAnswer: selectedAnswers[idx] || null,
        correctAnswer: q.correctAnswer || q.correct,
        isCorrect: (q.correctAnswer || q.correct) === selectedAnswers[idx]
      }))
    }
    
    // Store in sessionStorage for results page
    sessionStorage.setItem(`results_${testId}`, JSON.stringify(testResults))
    
    // Save to database
    try {
      const testConfig = JSON.parse(sessionStorage.getItem(`config_${testId}`) || '{}')
      
      const response = await fetch('/api/sessions/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: testConfig.subject || 'General',
          exam_type: testConfig.examType || 'Practice',
          difficulty: testConfig.difficulty || 'medium',
          question_count: questions.length,
          correct_count: correct,
          score: score,
          time_taken: 300 - timeRemaining, // Time spent
          answers: testResults.questions.map((q, idx) => ({
            questionText: q.question,
            options: questions[idx].options || [],
            userAnswer: q.userAnswer,
            correctAnswer: q.correctAnswer,
            topic: q.topic,
            difficulty: testConfig.difficulty || 'medium',
            explanation: questions[idx].explanation || '',
          }))
        }),
      })
      
      if (!response.ok) {
        console.error('Failed to save test results to database')
      }
    } catch (error) {
      console.error('Error saving test results:', error)
    }
    
    router.push(`/practice/results/${testId}`)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  // Show loading state while questions are being loaded
  if (questions.length === 0) {
    return (
      <main className="min-h-screen bg-muted/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-lg text-muted-foreground">Loading questions...</p>
        </div>
      </main>
    )
  }

  const question = questions[currentQuestion]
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
              <span className="text-muted-foreground">of {questions.length}</span>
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
            {question.options.map((option, idx) => {
              const optionLetter = option.charAt(0) // Get "A", "B", "C", or "D"
              const isSelected = selectedAnswers[currentQuestion] === optionLetter
              const correctAnswer = question.correctAnswer || question.correct
              const isCorrect = correctAnswer === optionLetter
              // Only show feedback AFTER user clicks Next (confirmedAnswers[currentQuestion] is true)
              const isConfirmed = confirmedAnswers[currentQuestion] || submitted
              const showFeedback = isConfirmed && (isCorrect || isSelected)
              
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectAnswer(optionLetter)}
                  disabled={isConfirmed}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left font-medium ${
                    showFeedback && isCorrect
                      ? 'border-green-500 bg-green-500 text-white'
                      : showFeedback && isSelected && !isCorrect
                      ? 'border-red-500 bg-red-500 text-white'
                      : isSelected
                      ? 'item-card border-2'
                      : 'border-border hover:border-accent/50 hover:bg-accent/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        showFeedback && isCorrect
                          ? 'border-white bg-white'
                          : showFeedback && isSelected && !isCorrect
                          ? 'border-white bg-white'
                          : isSelected
                          ? 'border-[#130000] dark:border-white bg-[#130000] dark:bg-white'
                          : 'border-muted-foreground'
                      }`}
                    >
                      {showFeedback && isCorrect && (
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                      )}
                      {showFeedback && isSelected && !isCorrect && (
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                      )}
                      {!showFeedback && isSelected && (
                        <div className="w-2 h-2 bg-white dark:bg-[#130000] rounded-full" />
                      )}
                    </div>
                    <span>{option}</span>
                  </div>
                </button>
              )
            })}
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

          {currentQuestion < questions.length - 1 ? (
            <Button
              onClick={handleNextQuestion}
              disabled={!isAnswered}
              className="flex-1 sm:flex-initial sm:ml-auto item-card border-2 hover:opacity-90"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleSubmitTest}
              disabled={!isAnswered}
              className="flex-1 sm:flex-initial sm:ml-auto item-card border-2 hover:opacity-90"
            >
              Submit Test
            </Button>
          )}
        </div>

        {/* Question Progress */}
        <div className="mt-8 pt-8 border-t">
          <p className="text-sm text-muted-foreground mb-4">
            Questions answered: {Object.keys(selectedAnswers).length} of {questions.length}
          </p>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-white dark:bg-[#130000] transition-all"
              style={{ width: `${((Object.keys(selectedAnswers).length) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
