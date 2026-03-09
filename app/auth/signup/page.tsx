'use client'

import { useRouter } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { AuthForm } from '@/components/forms/AuthForm'
import { motion } from 'framer-motion'
import { Sparkles, ArrowLeft } from 'lucide-react'

export default function SignUpPage() {
  const router = useRouter()

  const handleSubmit = (data: any) => {
    console.log('Sign up data:', data)
    router.push('/dashboard')
  }

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <Header />
      
      {/* Back Button */}
      <motion.button
        onClick={() => router.back()}
        whileHover={{ x: -3 }}
        whileTap={{ scale: 0.95 }}
        className="absolute top-24 left-4 sm:left-6 lg:left-8 z-20 flex items-center gap-2 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card/50 transition-colors duration-200"
        aria-label="Go back"
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="hidden sm:inline text-sm font-medium">Back</span>
      </motion.button>
      
      <div className="flex-1 relative px-4 sm:px-6 lg:px-8 py-12 sm:py-20 flex items-center justify-center overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 right-20 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          className="w-full max-w-xl"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <motion.div
            className="text-center mb-12 space-y-3"
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.3 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-accent">Join the revolution</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground">Create your account</h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-md mx-auto">
              Start your journey to exam mastery with StudyHQ today
            </p>
          </motion.div>

          {/* Auth Form */}
          <AuthForm type="signup" onSubmit={handleSubmit} />

          {/* Footer Text */}
          <motion.div
            className="mt-8 text-center space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.3 }}
          >
            <p className="text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
              By signing up, you agree to our{' '}
              <a href="#" className="text-accent hover:text-accent/80 font-medium">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-accent hover:text-accent/80 font-medium">
                Privacy Policy
              </a>
            </p>
          </motion.div>
        </motion.div>
      </div>

      <Footer />
    </main>
  )
}
