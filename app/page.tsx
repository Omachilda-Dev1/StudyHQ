'use client'

import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { Button } from '@/components/ui/button'
import { FeatureCard } from '@/components/cards/FeatureCard'
import { motion } from 'framer-motion'
import { BookOpen, Trophy, Sparkles, Users, ArrowRight, Zap, Target, Brain } from 'lucide-react'

export default function HomePage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.05 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  }

  const statVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { duration: 0.3 } },
  }

  return (
    <main className="min-h-screen flex flex-col bg-background">
      <Header variant="landing" showAuth={true} />

      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl" />
        </div>

        <motion.div
          className="max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Main Content */}
          <div className="max-w-4xl mx-auto text-center space-y-6">
            {/* Badge */}
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30">
                <Zap className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium text-accent">AI-Powered Learning Platform</span>
              </div>
            </motion.div>

            {/* Heading */}
            <motion.div variants={itemVariants} className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-balance leading-tight">
                <span className="text-foreground">Master your exams with</span>{' '}
                <span className="text-accent">intelligent practice</span>
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground text-balance max-w-3xl mx-auto leading-relaxed">
                StudyHQ combines AI-powered tutoring, competitive learning, and detailed analytics to help Nigerian students excel in their exams.
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 h-12 text-base font-semibold">
                <Link href="/auth/signup" className="flex items-center gap-2">
                  Start Free Practice
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="border-border px-8 h-12 text-base">
                <Link href="#features">Explore Features</Link>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div variants={itemVariants} className="grid grid-cols-3 gap-4 sm:gap-8 pt-8">
              {[
                { value: '10K+', label: 'Active Students', icon: Users },
                { value: '500+', label: 'Test Questions', icon: BookOpen },
                { value: '92%', label: 'Pass Rate', icon: Trophy },
              ].map((stat, i) => {
                const Icon = stat.icon
                return (
                  <motion.div
                    key={stat.label}
                    variants={statVariants}
                    custom={i}
                    className="item-card p-4 sm:p-6 rounded-lg border-2 shadow-lg"
                    whileHover={{ scale: 1.05, y: -5 }}
                  >
                    <Icon className="w-5 h-5 mb-2 mx-auto" />
                    <div className="text-2xl sm:text-3xl font-bold">{stat.value}</div>
                    <p className="text-xs sm:text-sm opacity-80 mt-1">{stat.label}</p>
                  </motion.div>
                )
              })}
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <motion.div
          className="max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-16 sm:mb-20">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Powerful tools for <span className="text-accent">exam success</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to prepare effectively and ace your exams
            </p>
          </motion.div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                icon: <BookOpen className="w-6 h-6" />,
                title: 'AI-Powered Practice',
                description: 'Unlimited practice tests with intelligent feedback tailored to your learning style',
                href: '/practice/setup',
              },
              {
                icon: <Brain className="w-6 h-6" />,
                title: 'Smart AI Tutor',
                description: 'Get instant explanations and personalized guidance from our advanced AI tutor',
                href: '/practice/setup',
              },
              {
                icon: <Trophy className="w-6 h-6" />,
                title: 'Study Arena',
                description: 'Compete with peers in real-time challenges and track your progress',
                href: '/arena',
              },
              {
                icon: <Target className="w-6 h-6" />,
                title: 'Parent Insights',
                description: 'Monitor student progress and get detailed performance analytics',
                href: '/parent/dashboard',
              },
            ].map((feature, i) => (
              <Link key={feature.title} href={feature.href}>
                <motion.div
                  variants={itemVariants}
                  custom={i}
                  whileHover={{ y: -8, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="item-card group p-6 sm:p-8 rounded-xl border-2 hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-2xl cursor-pointer"
                >
                  <div className="item-card-icon w-12 h-12 rounded-lg mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="opacity-80 leading-relaxed">{feature.description}</p>
                  <div className="mt-4 flex items-center font-semibold group-hover:translate-x-2 transition-transform">
                    Learn more <ArrowRight className="w-4 h-4 ml-2" />
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-28 bg-card/50 border-t border-border/50">
        <motion.div
          className="max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-16 sm:mb-20">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Get started in 3 simple steps
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Start your exam preparation journey today
            </p>
          </motion.div>

          {/* Steps */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Choose Your Path',
                description: 'Select your academic level, exam type, and subject areas to customize your learning experience',
              },
              {
                step: '02',
                title: 'Practice & Learn',
                description: 'Take practice tests and receive instant AI-powered explanations for every answer',
              },
              {
                step: '03',
                title: 'Track & Improve',
                description: 'Monitor your progress with detailed analytics and compete in the Study Arena',
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                variants={itemVariants}
                custom={i}
                className="relative"
              >
                {/* Connector Line */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-6 left-[60%] right-0 h-0.5 bg-gradient-to-r from-accent/50 to-transparent" />
                )}

                <div className="item-card relative z-10 p-6 rounded-xl border-2 shadow-lg">
                  <motion.div
                    className="w-14 h-14 rounded-full bg-[#130000] dark:bg-white text-white dark:text-[#130000] font-bold text-xl flex items-center justify-center mb-6 shadow-lg border-2"
                    whileHover={{ scale: 1.1 }}
                  >
                    {item.step}
                  </motion.div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="opacity-80 leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <motion.div
          className="max-w-7xl mx-auto"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Section Header */}
          <motion.div variants={itemVariants} className="text-center mb-16 sm:mb-20">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Currently <span className="text-accent">100% Free</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              All features are free while we grow our community. Premium features coming soon!
            </p>
          </motion.div>

          {/* Single Free Plan Card */}
          <div className="max-w-2xl mx-auto">
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -8, scale: 1.02 }}
              className="item-card relative p-10 rounded-xl border-2 shadow-2xl"
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#130000] dark:bg-white text-white dark:text-[#130000] text-sm font-semibold rounded-full">
                Limited Time Offer
              </div>

              <div className="text-center mb-8">
                <h3 className="text-3xl font-bold mb-2">
                  Free for Everyone
                </h3>
                <p className="text-sm opacity-80">
                  Get full access to all features at no cost
                </p>
              </div>

              <div className="text-center mb-8">
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-6xl font-bold">₦0</span>
                  <span className="text-lg opacity-70">forever</span>
                </div>
                <p className="text-sm opacity-70 mt-2">No credit card required</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {[
                  'Unlimited practice tests',
                  'AI-powered question generation',
                  'Instant AI explanations',
                  'Detailed progress analytics',
                  'Study Arena competitions',
                  'Parent dashboard access',
                  'All exam boards (JAMB, WAEC, NECO)',
                  'Community support',
                ].map((feature) => (
                  <div key={feature} className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 mt-0.5 flex-shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-sm opacity-90">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                asChild
                size="lg"
                className="w-full bg-[#130000] dark:bg-white hover:opacity-90 text-white dark:text-[#130000] text-lg h-14"
              >
                <Link href="/auth/signup">Start Learning Free</Link>
              </Button>

              <p className="text-center text-xs opacity-70 mt-4">
                Join thousands of Nigerian students preparing for their exams
              </p>
            </motion.div>
          </div>

          {/* Coming Soon Features */}
          <motion.div variants={itemVariants} className="mt-16 text-center">
            <p className="text-sm text-muted-foreground mb-6">
              Premium features coming soon (for power users):
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                'Offline Mode',
                'Priority AI Support',
                'Advanced Analytics',
                'Custom Study Plans',
                'Ad-Free Experience',
              ].map((feature) => (
                <div
                  key={feature}
                  className="px-4 py-2 rounded-full bg-card border border-border text-sm text-muted-foreground"
                >
                  {feature}
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* CTA Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-28 overflow-hidden bg-card/50 border-t border-border/50">
        {/* Background Elements */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          className="max-w-3xl mx-auto text-center space-y-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={itemVariants} className="space-y-4">
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground">
              Ready to ace your exams?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join thousands of Nigerian students preparing with StudyHQ. Start free today.
            </p>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 h-12 text-base font-semibold">
              <Link href="/auth/signup" className="flex items-center gap-2">
                Start Free Practice
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
    </main>
  )
}

