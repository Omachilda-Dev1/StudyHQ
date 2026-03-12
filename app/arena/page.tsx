'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Crown, Trophy, Medal, Zap, ArrowLeft } from 'lucide-react'

export default function ArenaPage() {
  const router = useRouter()
  const [challengeCode, setChallengeChallengeCode] = useState('')

  // Mock leaderboard data
  const leaderboard = [
    {
      rank: 1,
      name: 'Chioma Okafor',
      score: 2450,
      accuracy: 94,
      tests: 42,
      streak: 21,
      badge: 'Elite',
    },
    {
      rank: 2,
      name: 'Tunde Ahmed',
      score: 2380,
      accuracy: 92,
      tests: 38,
      streak: 18,
      badge: 'Master',
    },
    {
      rank: 3,
      name: 'Ngozi Eze',
      score: 2290,
      accuracy: 88,
      tests: 35,
      streak: 15,
      badge: 'Master',
    },
    {
      rank: 4,
      name: 'Adeyemi Bello',
      score: 2150,
      accuracy: 85,
      tests: 32,
      streak: 12,
      badge: 'Pro',
    },
    {
      rank: 5,
      name: 'You (John Doe)',
      score: 1890,
      accuracy: 87,
      tests: 28,
      streak: 8,
      badge: 'Advance',
      isYou: true,
    },
  ]

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-500" />
    if (rank === 2) return <Trophy className="w-5 h-5 text-gray-400" />
    if (rank === 3) return <Medal className="w-5 h-5 text-orange-600" />
    return null
  }

  const getBadgeColor = (badge: string) => {
    const colors: Record<string, string> = {
      Elite: 'bg-purple-100 text-purple-700',
      Master: 'bg-blue-100 text-blue-700',
      Pro: 'bg-green-100 text-green-700',
      Advance: 'bg-yellow-100 text-yellow-700',
    }
    return colors[badge] || 'bg-gray-100 text-gray-700'
  }

  return (
    <main className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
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
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold">Study Arena</h1>
            <p className="text-lg text-muted-foreground">
              Challenge other students and climb the global leaderboard
            </p>
          </div>

          {/* Create or Join Challenge */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Create Challenge Card */}
            <Card className="item-card p-6 sm:p-8 border-2 hover:shadow-lg transition-shadow">
              <div className="space-y-4">
                <Zap className="w-8 h-8" />
                <h2 className="text-2xl font-bold">Create Challenge</h2>
                <p className="opacity-80">
                  Start a new challenge and invite friends to compete
                </p>
                <Button asChild className="w-full bg-[#130000] dark:bg-white text-white dark:text-[#130000] hover:opacity-90">
                  <Link href="/practice/setup">Create Challenge</Link>
                </Button>
              </div>
            </Card>

            {/* Join Challenge Card */}
            <Card className="item-card p-6 sm:p-8 border-2 hover:shadow-lg transition-shadow">
              <div className="space-y-4">
                <Trophy className="w-8 h-8" />
                <h2 className="text-2xl font-bold">Join Challenge</h2>
                <p className="opacity-80">
                  Enter a challenge code to join a friend's test
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Challenge code"
                    value={challengeCode}
                    onChange={(e) => setChallengeChallengeCode(e.target.value)}
                  />
                  <Button disabled={!challengeCode.length} className="bg-[#130000] dark:bg-white text-white dark:text-[#130000] hover:opacity-90">Join</Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Global Leaderboard */}
          <div className="space-y-4">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold">Global Leaderboard</h2>
              <p className="text-muted-foreground">Top performers this month</p>
            </div>

            <div className="space-y-2">
              {leaderboard.map((player) => (
                <Card
                  key={player.rank}
                  className={`p-4 sm:p-6 flex items-center justify-between gap-4 hover:shadow-md transition-shadow ${
                    player.isYou ? 'border-primary border-2 bg-primary/5' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    {/* Rank */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {getRankIcon(player.rank) || (
                        <span className="w-8 h-8 bg-muted rounded-full flex items-center justify-center font-bold text-sm">
                          {player.rank}
                        </span>
                      )}
                    </div>

                    {/* Name and Badge */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold truncate">{player.name}</p>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${getBadgeColor(
                            player.badge
                          )}`}
                        >
                          {player.badge}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {player.tests} tests • {player.streak} day streak
                      </p>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-6 flex-shrink-0">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm text-muted-foreground">Accuracy</div>
                      <div className="font-bold text-primary">{player.accuracy}%</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Score</div>
                      <div className="text-2xl font-bold text-accent">{player.score}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Weekly Trends */}
          <Card className="item-card p-6 sm:p-8 border-2">
            <h2 className="text-2xl font-bold mb-6">Your Arena Stats</h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-[#130000]/10 dark:bg-white/10">
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs opacity-70 mt-2">Challenges Won</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-[#130000]/10 dark:bg-white/10">
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs opacity-70 mt-2">Challenges Joined</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-[#130000]/10 dark:bg-white/10">
                <div className="text-2xl font-bold">67%</div>
                <p className="text-xs opacity-70 mt-2">Win Rate</p>
              </div>
              <div className="text-center p-4 rounded-lg bg-[#130000]/10 dark:bg-white/10">
                <div className="text-2xl font-bold">#156</div>
                <p className="text-xs opacity-70 mt-2">Global Rank</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Footer />
    </main>
  )
}
