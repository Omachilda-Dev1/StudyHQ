'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Brain, Send, Sparkles, BookOpen, Lightbulb, Target, ArrowLeft } from 'lucide-react'
import { motion } from 'framer-motion'

export default function AITutorPage() {
  const router = useRouter()
  const [topic, setTopic] = useState('')
  const [explanation, setExplanation] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGetExplanation = async () => {
    if (!topic.trim()) return
    
    setLoading(true)
    setExplanation('')
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: `Explain the following topic in detail with examples: ${topic}. Include key concepts, practical applications, and study tips.`
        }),
      })
      
      if (!response.ok) {
        throw new Error('Failed to get explanation')
      }
      
      const data = await response.json()
      setExplanation(data.answer || 'Sorry, I could not generate an explanation.')
    } catch (error) {
      console.error('AI Error:', error)
      setExplanation('Sorry, there was an error. Please check your API keys and try again.')
    } finally {
      setLoading(false)
    }
  }

  const quickTopics = [
    'Photosynthesis',
    'Quadratic Equations',
    'Newton\'s Laws of Motion',
    'Chemical Bonding',
    'Cell Division',
    'Trigonometry',
  ]

  return (
    <main className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </motion.div>

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30">
              <Brain className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">AI Smart Tutor</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold">Get Instant Explanations</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Type any subject topic and get detailed explanations, examples, and study guidance from our AI tutor
            </p>
          </motion.div>

          {/* Main Input Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-6 sm:p-8 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/30">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-accent" />
                  <h2 className="text-xl font-bold">What do you want to learn?</h2>
                </div>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleGetExplanation()}
                    placeholder="Enter any topic (e.g., Photosynthesis, Quadratic Equations...)"
                    className="flex-1 px-4 py-3 rounded-lg bg-background border border-border focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
                    disabled={loading}
                  />
                  <Button
                    onClick={handleGetExplanation}
                    disabled={loading || !topic.trim()}
                    className="item-card border-2 hover:opacity-90 px-6"
                  >
                    {loading ? (
                      <span className="animate-spin">⏳</span>
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>

                {/* Quick Topics */}
                <div className="pt-4">
                  <p className="text-sm text-muted-foreground mb-3">Quick topics:</p>
                  <div className="flex flex-wrap gap-2">
                    {quickTopics.map((quickTopic) => (
                      <button
                        key={quickTopic}
                        onClick={() => {
                          setTopic(quickTopic)
                          setTimeout(() => handleGetExplanation(), 100)
                        }}
                        disabled={loading}
                        className="px-3 py-1.5 rounded-full bg-background border border-border hover:border-accent hover:bg-accent/10 transition-all text-sm font-medium disabled:opacity-50"
                      >
                        {quickTopic}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Explanation Result */}
          {explanation && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="p-6 sm:p-8">
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-5 h-5 text-accent" />
                  <h3 className="text-xl font-bold">Explanation</h3>
                </div>
                <div className="prose prose-sm max-w-none">
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">{explanation}</p>
                </div>
              </Card>
            </motion.div>
          )}

          {/* Features Grid */}
          {!explanation && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              <Card className="item-card p-6 border-2">
                <div className="item-card-icon w-10 h-10 rounded-lg mb-3 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-semibold mb-2">Detailed Explanations</h3>
                <p className="text-sm opacity-80">
                  Get comprehensive breakdowns of any topic with clear examples
                </p>
              </Card>

              <Card className="item-card p-6 border-2">
                <div className="item-card-icon w-10 h-10 rounded-lg mb-3 flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="font-semibold mb-2">Study Tips</h3>
                <p className="text-sm opacity-80">
                  Receive practical advice on how to master each concept
                </p>
              </Card>

              <Card className="item-card p-6 border-2">
                <div className="item-card-icon w-10 h-10 rounded-lg mb-3 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-semibold mb-2">24/7 Available</h3>
                <p className="text-sm opacity-80">
                  Learn at your own pace, anytime you need help
                </p>
              </Card>
            </motion.div>
          )}
        </div>
      </div>

      <Footer />
    </main>
  )
}
