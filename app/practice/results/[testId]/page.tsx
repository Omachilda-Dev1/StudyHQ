'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CheckCircle2, TrendingUp, Target, Award } from 'lucide-react'

export default function ResultsPage() {
  const router = useRouter()
  const params = useParams()
  const testId = params.testId as string

  // Load real test results from sessionStorage
  const [results, setResults] = useState<any>(null)
  useEffect(() => {
    const storedResults = sessionStorage.getItem(`results_${testId}`)
    if (storedResults) {
      setResults(JSON.parse(storedResults))
    }
  }, [testId])

  if (!results) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-lg text-muted-foreground">Loading results...</p>
        </div>
      </main>
    )
  }

  const { score, correct, total, questions } = results

  // Calculate topic accuracy from real data
  const topicAccuracy: { [key: string]: { correct: number; total: number } } = {}
  questions.forEach((q: any) => {
    const topic = q.topic || 'General'
    if (!topicAccuracy[topic]) {
      topicAccuracy[topic] = { correct: 0, total: 0 }
    }
    topicAccuracy[topic].total++
    if (q.isCorrect) {
      topicAccuracy[topic].correct++
    }
  })

  const topicAccuracyArray = Object.entries(topicAccuracy).map(([topic, data]) => ({
    topic,
    accuracy: Math.round((data.correct / data.total) * 100)
  }))

  const getPerformanceLevel = (score: number) => {
    if (score >= 90) return { level: 'Outstanding', color: 'text-amber-500', bg: 'bg-amber-500', icon: 'text-black' }
    if (score >= 80) return { level: 'Excellent', color: 'text-amber-500', bg: 'bg-amber-500', icon: 'text-black' }
    if (score >= 70) return { level: 'Good', color: 'text-amber-500', bg: 'bg-amber-500', icon: 'text-black' }
    if (score >= 60) return { level: 'Fair', color: 'text-amber-600', bg: 'bg-amber-600', icon: 'text-black' }
    return { level: 'Needs Improvement', color: 'text-amber-700', bg: 'bg-amber-700', icon: 'text-black' }
  }

  const performance = getPerformanceLevel(score)

  return (
    <main className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Score Summary */}
          <Card className={`p-8 sm:p-12 text-center ${performance.bg} border-2 border-amber-500`}>
            <div className="mb-6 flex justify-center">
              <CheckCircle2 className={`w-16 h-16 sm:w-20 sm:h-20 ${performance.icon}`} />
            </div>

            <h1 className="text-4xl sm:text-6xl font-bold mb-2 text-black">{score}%</h1>
            <p className={`text-2xl font-semibold mb-4 text-black`}>
              {performance.level}
            </p>

            <div className="flex justify-center gap-8 mb-6 text-center">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-black">{correct}</div>
                <p className="text-sm text-black/70">Correct Answers</p>
              </div>
              <div className="h-12 border-r border-black/20"></div>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-black">{total - correct}</div>
                <p className="text-sm text-black/70">Incorrect</p>
              </div>
            </div>

            <p className="text-black/80 mb-6">
              You answered {correct} out of {total} questions correctly
            </p>

            <div className="w-full bg-black/20 rounded-full h-3 overflow-hidden">
              <div
                className="h-full bg-black transition-all"
                style={{ width: `${score}%` }}
              />
            </div>
          </Card>

          {/* Insights Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <Card className="p-6 bg-amber-500 border-amber-500">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-black/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-black">Trending Up</h3>
                  <p className="text-sm text-black/80">
                    Your performance is improving with each test
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-amber-500 border-amber-500">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-black/20 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-black">Focus Areas</h3>
                  <p className="text-sm text-black/80">
                    You struggled with 3 topics - practice these more
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-amber-500 border-amber-500">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-black/20 rounded-lg flex items-center justify-center">
                  <Award className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1 text-black">Strengths</h3>
                  <p className="text-sm text-black/80">
                    You excelled in Biology and Physics topics
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Accuracy by Topic */}
          <Card className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold mb-6">Accuracy by Topic</h2>

            <div className="space-y-4">
              {topicAccuracyArray.map((item) => (
                <div key={item.topic}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium">{item.topic}</span>
                    <span className="font-bold text-amber-500">{item.accuracy}%</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 transition-all"
                      style={{ width: `${item.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recommended Next Topics */}
          <Card className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold mb-6">Recommended Next Topics</h2>

            <div className="space-y-3">
              {[
                { name: 'Photosynthesis & Cell Respiration', strength: 'Boost weak area' },
                { name: 'Organic Reactions', strength: 'Strengthen medium area' },
                { name: 'Quantum Mechanics', strength: 'Challenge yourself' },
              ].map((topic, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg border border-border hover:border-amber-500 hover:bg-amber-500/10 transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium">{topic.name}</p>
                    <p className="text-xs text-muted-foreground">{topic.strength}</p>
                  </div>
                  <Button variant="outline" size="sm" className="border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-black" asChild>
                    <Link href="/practice/setup">Practice</Link>
                  </Button>
                </div>
              ))}
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button size="lg" asChild className="flex-1 bg-amber-500 hover:bg-amber-600 text-black">
              <Link href="/practice/setup">Try Another Test</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="flex-1 border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-black">
              <Link href="/dashboard">Back to Dashboard</Link>
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  )
}
