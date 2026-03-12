'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ArrowLeft, Target, Users, Zap, Heart } from 'lucide-react'

export default function AboutPage() {
  const router = useRouter()

  return (
    <main className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Back Button */}
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>

          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold">About StudyHQ</h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Your smartest study companion for exam preparation
            </p>
          </div>

          {/* Mission */}
          <Card className="p-8">
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              StudyHQ is dedicated to revolutionizing exam preparation for students across Nigeria and beyond. 
              We believe that every student deserves access to high-quality, AI-powered learning tools that make 
              studying more effective, engaging, and accessible. Our platform combines cutting-edge artificial 
              intelligence with proven educational methodologies to help students achieve their academic goals.
            </p>
          </Card>

          {/* Values */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Card className="item-card p-6 border-2">
              <div className="item-card-icon w-12 h-12 rounded-lg mb-4 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Excellence</h3>
              <p className="text-sm opacity-80">
                We strive for excellence in everything we do, from our AI algorithms to our user experience.
              </p>
            </Card>

            <Card className="item-card p-6 border-2">
              <div className="item-card-icon w-12 h-12 rounded-lg mb-4 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Accessibility</h3>
              <p className="text-sm opacity-80">
                Quality education should be accessible to everyone, regardless of their background or location.
              </p>
            </Card>

            <Card className="item-card p-6 border-2">
              <div className="item-card-icon w-12 h-12 rounded-lg mb-4 flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Innovation</h3>
              <p className="text-sm opacity-80">
                We continuously innovate to provide the most effective and engaging learning experience.
              </p>
            </Card>

            <Card className="item-card p-6 border-2">
              <div className="item-card-icon w-12 h-12 rounded-lg mb-4 flex items-center justify-center">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Student-First</h3>
              <p className="text-sm opacity-80">
                Every decision we make is guided by what's best for our students and their success.
              </p>
            </Card>
          </div>

          {/* Story */}
          <Card className="p-8">
            <h2 className="text-2xl font-bold mb-4">Our Story</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                StudyHQ was born from a simple observation: students needed better tools to prepare for their exams. 
                Traditional study methods weren't keeping pace with the digital age, and many students struggled to 
                find quality practice materials and personalized guidance.
              </p>
              <p>
                We set out to change that by building a platform that combines the power of artificial intelligence 
                with deep understanding of Nigerian examination systems like JAMB, WAEC, and NECO. Our AI-powered 
                question generator creates unlimited practice tests tailored to each student's needs, while our 
                Smart Tutor provides instant explanations and guidance.
              </p>
              <p>
                Today, StudyHQ is helping thousands of students achieve their academic dreams. We're constantly 
                evolving, adding new features, and improving our platform based on student feedback. Our journey 
                has just begun, and we're excited to continue making exam preparation more effective and accessible 
                for students everywhere.
              </p>
            </div>
          </Card>

          {/* CTA */}
          <Card className="p-8 text-center bg-gradient-to-br from-accent/10 to-accent/5 border-accent/30">
            <h2 className="text-2xl font-bold mb-4">Join Thousands of Successful Students</h2>
            <p className="text-muted-foreground mb-6">
              Start your journey to exam success with StudyHQ today
            </p>
            <Button asChild className="item-card border-2 hover:opacity-90">
              <a href="/auth/signup">Get Started Free</a>
            </Button>
          </Card>
        </div>
      </div>

      <Footer />
    </main>
  )
}
