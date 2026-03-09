'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatsCard } from '@/components/cards/StatsCard'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { motion } from 'framer-motion'
import { ChevronRight, Flame, TrendingUp, BookOpen, Zap, Award, Clock, Target } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadUserData() {
      const supabase = createClient()
      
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
      }
      
      setLoading(false)
    }
    
    loadUserData()
  }, [])

  // Use real user data or fallback
  const userName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student'
  const studyStreak = 15 // TODO: Calculate from test_sessions
  const totalTests = 42 // TODO: Count from test_sessions
  const averageScore = 87 // TODO: Calculate from test_sessions

  const mockRecommendedTopics = [
    { id: 1, name: 'Photosynthesis', progress: 65, difficulty: 'Medium' },
    { id: 2, name: 'Chemical Bonding', progress: 42, difficulty: 'Hard' },
    { id: 3, name: 'Organic Chemistry', progress: 78, difficulty: 'Medium' },
  ]

  const mockTestHistory = [
    { id: 1, name: 'Biology - Final Exam Mock', score: 92, date: '2 days ago', status: 'Excellent' },
    { id: 2, name: 'Chemistry - Periodic Table', score: 78, date: '1 week ago', status: 'Good' },
    { id: 3, name: 'Mathematics - Calculus', score: 85, date: '2 weeks ago', status: 'Good' },
  ]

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
            </div>
          </motion.div>

          {/* Quick Start Button */}
          <motion.div variants={itemVariants}>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 h-12 text-base font-semibold">
                <Link href="/practice/setup" className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Start a Practice Test
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </motion.div>
          </motion.div>

          {/* Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                icon: Flame,
                label: 'Study Streak',
                value: studyStreak,
                unit: 'days',
                color: 'from-orange-400 to-red-500',
                trend: '+3',
              },
              {
                icon: BookOpen,
                label: 'Tests Completed',
                value: totalTests,
                unit: '',
                color: 'from-blue-400 to-blue-600',
                trend: '+8',
              },
              {
                icon: Award,
                label: 'Average Score',
                value: averageScore,
                unit: '%',
                color: 'from-green-400 to-emerald-600',
                trend: '+5',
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
                  View All
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="space-y-3">
                {mockRecommendedTopics.map((topic, i) => (
                  <motion.div
                    key={topic.id}
                    custom={i}
                    variants={itemVariants}
                    whileHover={{ x: 4 }}
                    className="p-5 rounded-lg bg-card border border-border/50 hover:border-accent/50 transition-all duration-300 group cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground mb-2">{topic.name}</h3>
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-gradient-to-r from-accent to-amber-400"
                              initial={{ width: 0 }}
                              animate={{ width: `${topic.progress}%` }}
                              transition={{ duration: 0.8, delay: i * 0.1 }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-muted-foreground whitespace-nowrap">{topic.progress}%</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-2">Difficulty: {topic.difficulty}</p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-accent transition-colors" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Recent Activity */}
            <motion.div variants={itemVariants} className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">Recent Activity</h2>
              
              <div className="space-y-3">
                {mockTestHistory.slice(0, 2).map((test, i) => (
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
                        <p className="text-xs text-green-500 font-semibold">{test.status}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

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
                        animate={{ width: '84%' }}
                        transition={{ duration: 1, delay: 0.5 }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">42/50 tests completed</p>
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
