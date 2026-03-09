'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { motion } from 'framer-motion'
import { Mail, Lock, User } from 'lucide-react'
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'

interface AuthFormProps {
  type: 'login' | 'signup'
  onSubmit?: (data: any) => void
}

export function AuthForm({ type, onSubmit }: AuthFormProps) {
  const [loading, setLoading] = useState(false)
  const [socialLoading, setSocialLoading] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  })
  const supabase = createClientComponentClient()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      if (type === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.name,
            },
          },
        })
        if (error) throw error
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        })
        if (error) throw error
      }
      
      onSubmit?.(formData)
    } catch (error: any) {
      console.error('Auth error:', error.message)
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSocialLogin = async (provider: 'google' | 'facebook') => {
    setSocialLoading(provider)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) throw error
    } catch (error: any) {
      console.error('Social login error:', error.message)
      alert(error.message)
      setSocialLoading(null)
    }
  }

  const socialVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.05, duration: 0.2 },
    }),
  }

  return (
    <motion.div
      className="w-full max-w-md mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name Field for Signup */}
        {type === 'signup' && (
          <motion.div
            className="space-y-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Label htmlFor="name" className="text-sm font-medium text-foreground">Full Name</Label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                id="name"
                name="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={handleChange}
                className="pl-10 h-11 bg-background border-border focus:border-accent focus:ring-2 focus:ring-accent/20"
                required
              />
            </div>
          </motion.div>
        )}

        {/* Email Field */}
        <motion.div
          className="space-y-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Label htmlFor="email" className="text-sm font-medium text-foreground">Email Address</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className="pl-10 h-11 bg-background border-border focus:border-accent focus:ring-2 focus:ring-accent/20"
              required
            />
          </div>
        </motion.div>

        {/* Password Field */}
        <motion.div
          className="space-y-2"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-sm font-medium text-foreground">Password</Label>
            {type === 'login' && (
              <Link href="#" className="text-xs text-accent hover:text-accent/80 transition-colors">Forgot?</Link>
            )}
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              className="pl-10 h-11 bg-background border-border focus:border-accent focus:ring-2 focus:ring-accent/20"
              required
            />
          </div>
        </motion.div>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Button 
            type="submit" 
            className="w-full h-11 bg-accent hover:bg-accent/90 text-accent-foreground font-medium transition-all duration-200"
            disabled={loading}
          >
            {loading ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                ⚙️
              </motion.div>
            ) : (
              type === 'login' ? 'Sign In' : 'Create Account'
            )}
          </Button>
        </motion.div>
      </form>

      {/* Or Continue With Text */}
      <motion.div
        className="mt-8 mb-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Or continue with</p>
      </motion.div>

      {/* Social Login Buttons */}
      <motion.div className="grid grid-cols-2 gap-3">
        {[
          {
            label: 'Google',
            provider: 'google' as const,
            bgColor: 'hover:bg-accent/10',
            borderColor: 'hover:border-accent',
            logo: (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
            ),
          },
          {
            label: 'Facebook',
            provider: 'facebook' as const,
            bgColor: 'hover:bg-accent/10',
            borderColor: 'hover:border-accent',
            logo: (
              <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            ),
          },
        ].map((provider, i) => (
          <motion.button
            key={provider.label}
            type="button"
            onClick={() => handleSocialLogin(provider.provider)}
            disabled={socialLoading !== null}
            custom={i}
            variants={socialVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ scale: socialLoading ? 1 : 1.05 }}
            whileTap={{ scale: socialLoading ? 1 : 0.95 }}
            className={`h-11 border border-border rounded-lg flex items-center justify-center transition-all duration-200 ${provider.bgColor} ${provider.borderColor} disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {socialLoading === provider.provider ? (
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                ⚙️
              </motion.div>
            ) : (
              <>
                {provider.logo}
                <span className="ml-2 text-sm font-medium text-foreground">{provider.label}</span>
              </>
            )}
          </motion.button>
        ))}
      </motion.div>

      {/* Footer Link */}
      <motion.div
        className="mt-8 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <p className="text-sm text-muted-foreground">
          {type === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <Link
            href={type === 'login' ? '/auth/signup' : '/auth/login'}
            className="text-accent hover:text-accent/80 font-semibold transition-colors"
          >
            {type === 'login' ? 'Sign Up' : 'Sign In'}
          </Link>
        </p>
      </motion.div>
    </motion.div>
  )
}
