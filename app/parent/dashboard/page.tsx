'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { TrendingUp, AlertCircle, CheckCircle, Calendar, ArrowLeft } from 'lucide-react'

export default function ParentDashboardPage() {
  const router = useRouter()
  // Mock data for students under this parent
  const students = [
    {
      id: 1,
      name: 'Chioma Okafor',
      grade: 'Senior 3',
      averageScore: 87,
      testsCompleted: 42,
      studyStreak: 15,
      strongSubjects: ['Biology', 'Chemistry'],
      weakSubjects: ['Mathematics'],
      lastActive: '2 hours ago',
      performance: 'improving',
    },
    {
      id: 2,
      name: 'Tunde Ahmed',
      grade: 'Senior 2',
      averageScore: 78,
      testsCompleted: 28,
      studyStreak: 8,
      strongSubjects: ['Physics', 'English'],
      weakSubjects: ['Chemistry', 'History'],
      lastActive: '5 hours ago',
      performance: 'stable',
    },
  ]

  // Mock weekly performance data
  const weeklyData = [
    { day: 'Mon', score: 82 },
    { day: 'Tue', score: 85 },
    { day: 'Wed', score: 78 },
    { day: 'Thu', score: 88 },
    { day: 'Fri', score: 91 },
    { day: 'Sat', score: 89 },
    { day: 'Sun', score: 85 },
  ]

  const maxScore = Math.max(...weeklyData.map((d) => d.score))

  return (
    <main className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Back Button */}
          <Button
            variant="outline"
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold">Parent Dashboard</h1>
              <p className="text-muted-foreground mt-2">Monitor your children's exam preparation</p>
            </div>
          </div>

          {/* Students Overview */}
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Your Students</h2>

            {students.map((student) => (
              <Card key={student.id} className="item-card p-6 sm:p-8 border-2 space-y-6">
                {/* Student Header */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-bold">{student.name}</h3>
                    <p className="opacity-70">{student.grade}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-bold">{student.averageScore}%</div>
                    <p className="text-sm opacity-70">Average Score</p>
                  </div>
                </div>

                <div className="border-t"></div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4 sm:gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{student.testsCompleted}</div>
                    <p className="text-xs sm:text-sm opacity-70">Tests Done</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">{student.studyStreak}</div>
                    <p className="text-xs sm:text-sm opacity-70">Day Streak</p>
                  </div>
                  <div className="text-center">
                    <div className="text-sm opacity-70">Last Active</div>
                    <p className="text-sm font-medium">{student.lastActive}</p>
                  </div>
                </div>

                {/* Strong & Weak Subjects */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <h4 className="font-semibold">Strong Subjects</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {student.strongSubjects.map((subject) => (
                        <span
                          key={subject}
                          className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <AlertCircle className="w-5 h-5 text-orange-600" />
                      <h4 className="font-semibold">Areas to Improve</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {student.weakSubjects.map((subject) => (
                        <span
                          key={subject}
                          className="px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-sm font-medium"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Weekly Chart */}
                <div className="space-y-4 pt-4 border-t">
                  <h4 className="font-semibold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Weekly Performance
                  </h4>

                  <div className="flex items-end gap-2 h-32 bg-muted/50 p-4 rounded-lg">
                    {weeklyData.map((day) => (
                      <div
                        key={day.day}
                        className="flex-1 flex flex-col items-center gap-2"
                      >
                        <div
                          className="w-full bg-primary rounded-t transition-all"
                          style={{
                            height: `${(day.score / maxScore) * 100}px`,
                            minHeight: '4px',
                          }}
                        />
                        <span className="text-xs text-muted-foreground">{day.day}</span>
                      </div>
                    ))}
                  </div>

                  <p className="text-sm text-muted-foreground">
                    Average: {Math.round(weeklyData.reduce((a, b) => a + b.score, 0) / weeklyData.length)}%
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button variant="outline" asChild className="flex-1">
                    <Link href="#">View Detailed Report</Link>
                  </Button>
                  <Button asChild className="flex-1 item-card border-2 hover:opacity-90">
                    <Link href="#">Send Message</Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Overall Family Stats */}
          <Card className="item-card p-6 sm:p-8 border-2">
            <h2 className="text-2xl font-bold mb-6">Family Overview</h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
              <div>
                <div className="text-3xl font-bold">2</div>
                <p className="text-sm opacity-70 mt-2">Students</p>
              </div>
              <div>
                <div className="text-3xl font-bold">70</div>
                <p className="text-sm opacity-70 mt-2">Total Tests</p>
              </div>
              <div>
                <div className="text-3xl font-bold">23</div>
                <p className="text-sm opacity-70 mt-2">Combined Streak</p>
              </div>
              <div>
                <div className="text-3xl font-bold">83%</div>
                <p className="text-sm opacity-70 mt-2">Family Average</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Footer />
    </main>
  )
}
