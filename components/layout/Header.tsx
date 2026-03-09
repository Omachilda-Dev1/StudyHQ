'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/ThemeToggle'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'

interface HeaderProps {
  variant?: 'landing' | 'dashboard' | 'minimal'
  showAuth?: boolean
}

export function Header({ variant = 'minimal', showAuth = false }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Link href="/" className="flex items-center gap-2.5 group">
              <motion.div 
                className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center"
                whileHover={{ rotate: 5, scale: 1.05 }}
              >
                <BookOpen className="w-4 h-4 text-accent-foreground" />
              </motion.div>
              <span className="font-bold text-lg hidden sm:inline text-foreground group-hover:text-accent transition-colors">StudyHQ</span>
            </Link>
          </motion.div>

          {/* Navigation */}
          {variant === 'landing' && (
            <nav className="hidden md:flex items-center gap-8">
              {['Features', 'How It Works', 'Pricing'].map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.1 }}
                >
                  <Link 
                    href={`#${item.toLowerCase().replace(' ', '-')}`}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                  >
                    {item}
                  </Link>
                </motion.div>
              ))}
            </nav>
          )}

          {/* Right Side */}
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            <ThemeToggle />
            
            {showAuth && (
              <div className="flex items-center gap-2 sm:gap-3">
                <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                  <Link href="/auth/login">Sign In</Link>
                </Button>
                <Button size="sm" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Link href="/auth/signup">Get Started</Link>
                </Button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </header>
  )
}
