'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ChevronRight } from 'lucide-react'
import { createSupabaseClient } from '@/lib/supabase/client'

export default function PracticeSetupPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [formData, setFormData] = useState({
    level: '',
    examType: '',
    subject: '',
    questionCount: 20,
    difficulty: 'mixed',
  })

  // Check authentication on mount
  useEffect(() => {
    async function checkAuth() {
      const supabase = createSupabaseClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        // Redirect to login if not authenticated
        router.push('/auth/login?redirect=/practice/setup')
        return
      }
      
      setCheckingAuth(false)
    }
    
    checkAuth()
  }, [router])

  // Show loading while checking auth
  if (checkingAuth) {
    return (
      <main className="min-h-screen flex flex-col bg-background">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading...</p>
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  const levels = ['JAMB', 'WAEC', 'NECO', 'Post-Secondary']
  const examTypes = ['Full Mock', 'Topic Practice', 'Speed Test']
  const subjects = ['Biology', 'Chemistry', 'Mathematics', 'Physics', 'English', 'History']
  const questionCounts = [10, 20, 30, 50]
  const difficulties = ['Easy', 'Medium', 'Hard', 'Mixed']

  const handleStepChange = (step: number) => {
    if (step > currentStep || currentStep > 1) {
      setCurrentStep(step)
    }
  }

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleStartTest = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Call API to generate questions with AI
      const response = await fetch('/api/questions/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: formData.subject,
          level: formData.level,
          examType: formData.examType,
          difficulty: formData.difficulty,
          count: formData.questionCount,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate questions')
      }

      const data = await response.json()
      
      // Store questions and config in sessionStorage
      const testId = data.testId || Math.random().toString(36).substr(2, 9)
      sessionStorage.setItem(`test_${testId}`, JSON.stringify(data.questions))
      sessionStorage.setItem(`config_${testId}`, JSON.stringify(formData))
      router.push(`/practice/${testId}`)
    } catch (err) {
      console.error('Error generating questions:', err)
      setError('Failed to generate questions. Please try again.')
      setLoading(false)
    }
  }

  const canProceed = () => {
    const validators = {
      1: !!formData.level,
      2: !!formData.examType,
      3: !!formData.subject,
      4: !!formData.questionCount,
      5: !!formData.difficulty,
    }
    return validators[currentStep as keyof typeof validators]
  }

  return (
    <main className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-2xl mx-auto">
          {/* Back Button */}
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 mb-6"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>

          {/* Progress Indicator */}
          <div className="mb-8 sm:mb-12">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-3xl font-bold">Setup Your Practice Test</h1>
              <span className="text-sm text-muted-foreground">
                Step {currentStep} of 5
              </span>
            </div>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((step) => (
                <div
                  key={step}
                  className={`flex-1 h-2 rounded-full transition-colors ${
                    step <= currentStep ? 'bg-white dark:bg-[#130000]' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Step Content */}
          <Card className="p-6 sm:p-8 mb-8">
            {/* Step 1: Academic Level */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">What is your academic level?</h2>
                  <p className="text-muted-foreground">Choose the examination body or level</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {levels.map((level) => (
                    <button
                      key={level}
                      onClick={() => setFormData((prev) => ({ ...prev, level }))}
                      className={`p-4 rounded-lg border-2 transition-all text-left font-medium ${
                        formData.level === level
                          ? 'item-card border-2'
                          : 'border-border hover:border-accent/50 hover:bg-accent/10'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: Exam Type */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">What type of test?</h2>
                  <p className="text-muted-foreground">Choose how you want to practice</p>
                </div>

                <div className="space-y-3">
                  {examTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => setFormData((prev) => ({ ...prev, examType: type }))}
                      className={`w-full p-4 rounded-lg border-2 transition-all text-left font-medium ${
                        formData.examType === type
                          ? 'item-card border-2'
                          : 'border-border hover:border-accent/50 hover:bg-accent/10'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Subject */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Choose a subject</h2>
                  <p className="text-muted-foreground">Select what you want to practice</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {subjects.map((subject) => (
                    <button
                      key={subject}
                      onClick={() => setFormData((prev) => ({ ...prev, subject }))}
                      className={`p-4 rounded-lg border-2 transition-all text-left font-medium ${
                        formData.subject === subject
                          ? 'item-card border-2'
                          : 'border-border hover:border-accent/50 hover:bg-accent/10'
                      }`}
                    >
                      {subject}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Question Count */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">How many questions?</h2>
                  <p className="text-muted-foreground">Choose the test length</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {questionCounts.map((count) => (
                    <button
                      key={count}
                      onClick={() => setFormData((prev) => ({ ...prev, questionCount: count }))}
                      className={`p-4 rounded-lg border-2 transition-all font-medium text-center ${
                        formData.questionCount === count
                          ? 'item-card border-2'
                          : 'border-border hover:border-accent/50 hover:bg-accent/10'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 5: Difficulty */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">Select difficulty</h2>
                  <p className="text-muted-foreground">Choose the challenge level</p>
                </div>

                <div className="space-y-3">
                  {difficulties.map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setFormData((prev) => ({ ...prev, difficulty: diff }))}
                      className={`w-full p-4 rounded-lg border-2 transition-all text-left font-medium ${
                        formData.difficulty === diff
                          ? 'item-card border-2'
                          : 'border-border hover:border-accent/50 hover:bg-accent/10'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Navigation Buttons */}
          {error && (
            <div className="mb-4 p-4 bg-red-500/10 border border-red-500 rounded-lg text-red-500 text-sm">
              {error}
            </div>
          )}
          
          <div className="flex gap-3">
            {currentStep > 1 && (
              <Button
                variant="outline"
                onClick={handlePrev}
                className="flex-1"
              >
                Go Back
              </Button>
            )}

            {currentStep < 5 ? (
              <Button
                onClick={handleNext}
                disabled={!canProceed()}
                className="flex-1 item-card border-2 hover:opacity-90"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleStartTest}
                disabled={!canProceed() || loading}
                className="flex-1 item-card border-2 hover:opacity-90"
              >
                {loading ? (
                  <>
                    <span className="animate-spin mr-2">⏳</span>
                    Generating Questions...
                  </>
                ) : (
                  <>
                    Start Test
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}

