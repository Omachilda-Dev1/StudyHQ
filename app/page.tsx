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
          <div className="absolute top-20 right-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl" />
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
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/30">
                <Zap className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium text-amber-500">AI-Powered Learning Platform</span>
              </div>
            </motion.div>

            {/* Heading */}
            <motion.div variants={itemVariants} className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-balance leading-tight">
                <span className="text-foreground">Master your exams with</span>{' '}
                <span className="text-amber-500">intelligent practice</span>
              </h1>
              <p className="text-base sm:text-lg text-muted-foreground text-balance max-w-3xl mx-auto leading-relaxed">
                StudyHQ combines AI-powered tutoring, competitive learning, and detailed analytics to help Nigerian students excel in their exams.
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Button size="lg" asChild className="bg-amber-500 hover:bg-amber-600 text-black px-8 h-12 text-base font-semibold">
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
                    className="p-4 sm:p-6 rounded-lg bg-amber-500 text-black border-2 border-amber-500 shadow-lg"
                    whileHover={{ scale: 1.05, y: -5 }}
                  >
                    <Icon className="w-5 h-5 text-black mb-2 mx-auto" />
                    <div className="text-2xl sm:text-3xl font-bold text-black">{stat.value}</div>
                    <p className="text-xs sm:text-sm text-black/80 mt-1">{stat.label}</p>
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
                  className="group p-6 sm:p-8 rounded-xl bg-amber-500 text-black border-2 border-amber-500 hover:border-amber-600 transition-all duration-300 shadow-lg hover:shadow-2xl cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-lg bg-black/10 text-black mb-4 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-black mb-2">{feature.title}</h3>
                  <p className="text-black/80 leading-relaxed">{feature.description}</p>
                  <div className="mt-4 flex items-center text-black font-semibold group-hover:translate-x-2 transition-transform">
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

                <div className="relative z-10 p-6 rounded-xl bg-amber-500 text-black border-2 border-amber-500 shadow-lg">
                  <motion.div
                    className="w-14 h-14 rounded-full bg-white text-black font-bold text-xl flex items-center justify-center mb-6 shadow-lg border-2 border-white"
                    whileHover={{ scale: 1.1 }}
                  >
                    {item.step}
                  </motion.div>
                  <h3 className="text-xl font-semibold text-black mb-3">{item.title}</h3>
                  <p className="text-black/80 leading-relaxed">{item.description}</p>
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
              Simple, transparent <span className="text-accent">pricing</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that works best for you
            </p>
          </motion.div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                name: 'Free',
                price: '₦0',
                period: 'forever',
                description: 'Perfect for getting started',
                features: [
                  '10 practice tests per month',
                  'Basic AI explanations',
                  'Progress tracking',
                  'Community access',
                ],
                cta: 'Start Free',
                href: '/auth/signup',
                popular: false,
              },
              {
                name: 'Premium',
                price: '₦2,500',
                period: 'per month',
                description: 'Best for serious students',
                features: [
                  'Unlimited practice tests',
                  'Advanced AI tutor',
                  'Detailed analytics',
                  'Study Arena access',
                  'Priority support',
                  'Offline mode',
                ],
                cta: 'Get Premium',
                href: '/auth/signup',
                popular: true,
              },
              {
                name: 'Family',
                price: '₦5,000',
                period: 'per month',
                description: 'For families with multiple students',
                features: [
                  'Up to 5 student accounts',
                  'All Premium features',
                  'Parent dashboard',
                  'Performance reports',
                  'Dedicated support',
                ],
                cta: 'Get Family Plan',
                href: '/auth/signup',
                popular: false,
              },
            ].map((plan, i) => (
              <motion.div
                key={plan.name}
                variants={itemVariants}
                custom={i}
                whileHover={{ y: -8, scale: 1.02 }}
                className={`relative p-8 rounded-xl border-2 transition-all duration-300 shadow-lg ${
                  plan.popular
                    ? 'bg-amber-500 text-black border-amber-500 shadow-2xl'
                    : 'bg-card text-foreground border-border hover:border-amber-500/50'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-black text-white text-sm font-semibold rounded-full">
                    Most Popular
                  </div>
                )}

                <div className="mb-6">
                  <h3 className={`text-2xl font-bold mb-2 ${plan.popular ? 'text-black' : 'text-foreground'}`}>
                    {plan.name}
                  </h3>
                  <p className={`text-sm ${plan.popular ? 'text-black/80' : 'text-muted-foreground'}`}>
                    {plan.description}
                  </p>
                </div>

                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-bold ${plan.popular ? 'text-black' : 'text-foreground'}`}>
                      {plan.price}
                    </span>
                    <span className={`text-sm ${plan.popular ? 'text-black/70' : 'text-muted-foreground'}`}>
                      {plan.period}
                    </span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <svg
                        className={`w-5 h-5 mt-0.5 flex-shrink-0 ${plan.popular ? 'text-black' : 'text-amber-500'}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className={`text-sm ${plan.popular ? 'text-black/90' : 'text-muted-foreground'}`}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  className={`w-full ${
                    plan.popular
                      ? 'bg-black hover:bg-black/90 text-white'
                      : 'bg-amber-500 hover:bg-amber-600 text-black'
                  }`}
                >
                  <Link href={plan.href}>{plan.cta}</Link>
                </Button>
              </motion.div>
            ))}
          </div>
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
