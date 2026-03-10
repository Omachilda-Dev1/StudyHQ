'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatsCard } from '@/components/cards/StatsCard'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { motion } from 'framer-motion'
import { ChevronRight, Flame, TrendingUp, BookOpen, Zap, Award, Clock, Target, Brain, Trophy, Send, Sparkles } from 'lucide-react'
import { createSupabaseClient } from '@/lib/supabase/client'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [aiQuestion, setAiQuestion] = useState('')
  const [aiResponse, setAiResponse] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [testSessions, setTestSessions] = useState<any[]>([])
  const [stats, setStats] = useState({
    studyStreak: 0,
    totalTests: 0,
    averageScore: 0,
  })

  useEffect(() => {
    async function loadUserData() {
      const supabase = createSupabaseClient()
      
      // Get current user
      const { data: { user: authUser } } = await supabase.auth.getUser()
      
      if (authUser) {
        setUser(authUser)
        
        // Get user profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', authUser.id)
          .single()
        
        setProfile(profileData)

        // Get test sessions
        const { data: sessions } = await supabase
          .from('test_sessions')
          .select('*')
          .eq('user_id', authUser.id)
          .order('created_at', { ascending: false })
          .limit(10)

        if (sessions && sessions.length > 0) {
          setTestSessions(sessions)

          // Calculate real stats
          const completedSessions = sessions.filter(s => s.status === 'completed')
          const totalTests = completedSessions.length
          const totalScore = completedSessions.reduce((sum, s) => sum + (s.score || 0), 0)
          const averageScore = totalTests > 0 ? Math.round(totalScore / totalTests) : 0

          // Calculate study streak (consecutive days with tests)
          const today = new Date()
          let streak = 0
          const sessionDates = completedSessions.map(s => new Date(s.created_at).toDateString())
          const uniqueDates = [...new Set(sessionDates)].sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
          
          for (let i = 0; i < uniqueDates.length; i++) {
            const sessionDate = new Date(uniqueDates[i])
            const expectedDate = new Date(today)
            expectedDate.setDate(today.getDate() - i)
            
            if (sessionDate.toDateString() === expectedDate.toDateString()) {
              streak++
            } else {
              break
            }
          }

          setStats({
            studyStreak: streak,
            totalTests,
            averageScore,
          })
        }
      }
      
      setLoading(false)
    }
    
    loadUserData()
  }, [])

  // Use real user data or fallback
  const userName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student'

  // Format test history from real data
  const testHistory = testSessions.map(session => {
    const date = new Date(session.created_at)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    let dateStr = ''
    if (diffDays === 0) dateStr = 'Today'
    else if (diffDays === 1) dateStr = 'Yesterday'
    else if (diffDays < 7) dateStr = `${diffDays} days ago`
    else if (diffDays < 30) dateStr = `${Math.floor(diffDays / 7)} weeks ago`
    else dateStr = `${Math.floor(diffDays / 30)} months ago`

    const score = session.score || 0
    let status = 'Needs Work'
    if (score >= 90) status = 'Excellent'
    else if (score >= 75) status = 'Good'
    else if (score >= 60) status = 'Fair'

    return {
      id: session.id,
      name: `${session.subject || 'Test'} - ${session.exam_type || 'Practice'}`,
      score,
      date: dateStr,
      status,
    }
  })

  // Show message if no tests yet
  const hasNoTests = testSessions.length === 0

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  }

  const handleAskAI = async () => {
    if (!aiQuestion.trim()) return
    
    setAiLoading(true)
    setAiResponse('')
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: aiQuestion }),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get AI response')
      }
      
      const data = await response.json()
      setAiResponse(data.answer || 'Sorry, I could not generate a response.')
    } catch (error) {
      console.error('AI Error:', error)
      setAiResponse('Sorry, there was an error processing your question. Please check your API keys and try again.')
    } finally {
      setAiLoading(false)
    }
  }

  const features = [
    {
      icon: BookOpen,
      title: 'AI-Powered Practice',
      description: 'Unlimited practice tests with intelligent feedback',
      href: '/practice/setup',
      color: 'from-blue-400 to-blue-600',
    },
    {
      icon: Brain,
      title: 'Smart AI Tutor',
      description: 'Get instant explanations and guidance',
      href: '/practice/setup',
      color: 'from-purple-400 to-purple-600',
    },
    {
      icon: Trophy,
      title: 'Study Arena',
      description: 'Compete with peers in real-time',
      href: '/arena',
      color: 'from-amber-400 to-amber-600',
    },
    {
      icon: Target,
      title: 'Parent Insights',
      description: 'Monitor progress and analytics',
      href: '/parent/dashboard',
      color: 'from-green-400 to-green-600',
    },
  ]

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <Header variant="dashboard" />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <motion.div
          className="max-w-7xl mx-auto space-y-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Welcome Section */}
          <motion.div variants={itemVariants} className="space-y-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground">
                  Welcome back, <span className="text-accent">{userName.split(' ')[0]}</span>
                </h1>
                <p className="text-base sm:text-lg text-muted-foreground mt-2">
                  Let's keep your momentum going. You're doing great!
                </p>
              </div>
              <Button variant="outline" asChild className="hidden sm:flex">
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          </motion.div>

          {/* AI Chat Box */}
          <motion.div variants={itemVariants}>
            <Card className="p-6 bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/30">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h2 className="text-xl font-bold text-foreground">Ask AI Anything</h2>
              </div>
              
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAskAI()}
                    placeholder="Ask me anything about your studies..."
                    className="flex-1 px-4 py-3 rounded-lg bg-background border border-border focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all"
                    disabled={aiLoading}
                  />
                  <Button
                    onClick={handleAskAI}
                    disabled={aiLoading || !aiQuestion.trim()}
                    className="bg-amber-500 hover:bg-amber-600 text-black px-6"
                  >
                    {aiLoading ? (
                      <span className="animate-spin">⏳</span>
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                
                {aiResponse && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg bg-background border border-border"
                  >
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{aiResponse}</p>
                  </motion.div>
                )}
              </div>
            </Card>
          </motion.div>

          {/* Features Grid */}
          <motion.div variants={itemVariants}>
            <h2 className="text-2xl font-bold text-foreground mb-4">Quick Access</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {features.map((feature, i) => {
                const Icon = feature.icon
                return (
                  <Link key={feature.title} href={feature.href}>
                    <motion.div
                      whileHover={{ y: -4, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="p-5 rounded-xl bg-amber-500 text-black border-2 border-amber-500 hover:border-amber-600 transition-all duration-300 shadow-lg hover:shadow-xl cursor-pointer group h-full"
                    >
                      <div className={`w-10 h-10 rounded-lg bg-black/10 text-black mb-3 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="font-semibold text-black mb-1 text-sm">{feature.title}</h3>
                      <p className="text-xs text-black/80 leading-relaxed">{feature.description}</p>
                      <div className="mt-3 flex items-center text-black text-xs font-semibold group-hover:translate-x-1 transition-transform">
                        Open <ChevronRight className="w-3 h-3 ml-1" />
                      </div>
                    </motion.div>
                  </Link>
                )
              })}
            </div>
          </motion.div>

          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                icon: Flame,
                label: 'Study Streak',
                value: stats.studyStreak,
                unit: 'days',
                color: 'from-orange-400 to-red-500',
                trend: stats.studyStreak > 0 ? `+${stats.studyStreak}` : '0',
              },
              {
                icon: BookOpen,
                label: 'Tests Completed',
                value: stats.totalTests,
                unit: '',
                color: 'from-blue-400 to-blue-600',
                trend: stats.totalTests > 0 ? `+${stats.totalTests}` : '0',
              },
              {
                icon: Award,
                label: 'Average Score',
                value: stats.averageScore,
                unit: '%',
                color: 'from-green-400 to-emerald-600',
                trend: stats.averageScore > 0 ? `${stats.averageScore}%` : '0%',
              },
            ].map((stat, i) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={stat.label}
                  custom={i}
                  variants={itemVariants}
                  whileHover={{ y: -8 }}
                  className="p-6 rounded-xl bg-card border border-border/50 hover:border-accent/50 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} bg-opacity-20`}>
                      <Icon className="w-5 h-5 text-accent" />
                    </div>
                    <span className="text-xs font-semibold text-green-500 bg-green-500/10 px-2 py-1 rounded">
                      {stat.trend}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-foreground">{stat.value}</span>
                    {stat.unit && <span className="text-sm text-muted-foreground">{stat.unit}</span>}
                  </div>
                </motion.div>
              )
            })}
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recommended Topics */}
            <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-foreground">Recommended for You</h2>
                <Link href="/practice/setup" className="text-sm text-accent hover:text-accent/80 font-semibold flex items-center gap-1">
                  Start Practice
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {hasNoTests ? (
                <motion.div
                  variants={itemVariants}
                  className="p-8 rounded-lg bg-card border border-border/50 text-center"
                >
                  <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-foreground mb-2">No tests yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Start your first practice test to see personalized recommendations
                  </p>
                  <Button asChild className="bg-amber-500 hover:bg-amber-600 text-black">
                    <Link href="/practice/setup">Start Practice Test</Link>
                  </Button>
                </motion.div>
              ) : (
                <div className="space-y-3">
                  <motion.div
                    variants={itemVariants}
                    whileHover={{ x: 4 }}
                    className="p-5 rounded-lg bg-card border border-border/50 hover:border-accent/50 transition-all duration-300 group cursor-pointer"
                  >
                    <Link href="/practice/setup">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground mb-2">Continue Learning</h3>
                          <p className="text-sm text-muted-foreground">
                            Based on your recent performance, we recommend practicing more {testSessions[0]?.subject || 'topics'}
                          </p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
                      </div>
                    </Link>
                  </motion.div>
                </div>
              )}
            </motion.div>

            {/* Recent Activity */}
            <motion.div variants={itemVariants} className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">Recent Activity</h2>
              
              {hasNoTests ? (
                <div className="p-6 rounded-lg bg-card border border-border/50 text-center">
                  <Clock className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    Your recent test activity will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {testHistory.slice(0, 2).map((test, i) => (
                    <motion.div
                      key={test.id}
                      custom={i}
                      variants={itemVariants}
                      className="p-4 rounded-lg bg-card border border-border/50 hover:border-accent/50 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground text-sm truncate">{test.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{test.date}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-bold text-accent text-sm">{test.score}%</p>
                          <p className={`text-xs font-semibold ${
                            test.score >= 75 ? 'text-green-500' : test.score >= 60 ? 'text-yellow-500' : 'text-red-500'
                          }`}>{test.status}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Next Study Goal */}
              <motion.div
                variants={itemVariants}
                className="p-5 rounded-lg bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/30"
              >
                <div className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-accent flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-semibold text-foreground text-sm">Next Goal</p>
                    <p className="text-xs text-muted-foreground mt-1">Complete 50 tests this month</p>
                    <div className="mt-3 h-2 bg-background rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-accent"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((stats.totalTests / 50) * 100, 100)}%` }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{stats.totalTests}/50 tests completed</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <Footer />
    </main>
  )
}
