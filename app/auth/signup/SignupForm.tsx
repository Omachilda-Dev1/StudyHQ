'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthCard, FormError, friendlyAuthError } from '@/components/auth/AuthCard'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const ROLES = [
  { value: 'student', label: 'I’m a student', hint: 'Practise and track my progress' },
  { value: 'parent', label: 'I’m a parent', hint: 'Follow my child’s progress' },
] as const

export function SignupForm({ next }: { next: string }) {
  const router = useRouter()
  const [role, setRole] = useState<'student' | 'parent'>('student')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get('password'))
    if (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
      setError('Use at least 8 characters, including a letter and a number.')
      return
    }
    setPending(true)
    setError(null)
    const email = String(form.get('email')).trim()
    const destination = role === 'parent' ? '/parent' : next
    const { data, error } = await createClient().auth.signUp({
      email,
      password,
      options: {
        data: { full_name: String(form.get('name')).trim(), role },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(destination)}`,
      },
    })
    if (error) {
      setError(friendlyAuthError(error.message))
      setPending(false)
      return
    }
    if (data.session) {
      router.replace(destination)
      router.refresh()
    } else {
      setSentTo(email)
    }
  }

  if (sentTo) {
    return (
      <AuthCard title="Check your email">
        <div className="space-y-4 text-center">
          <MailCheck className="text-primary mx-auto size-10" />
          <p className="text-muted-foreground text-sm">
            We sent a confirmation link to <strong className="text-foreground">{sentTo}</strong>. Open it on this device
            to finish setting up your account.
          </p>
          <p className="text-muted-foreground text-xs">Can’t find it? Check your spam or promotions folder.</p>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Create your free account"
      description="Start practising in under a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link href="/auth/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError message={error} />
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">Account type</legend>
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={cn(
                'has-[:focus-visible]:ring-ring/50 cursor-pointer rounded-lg border p-3 text-sm transition-colors has-[:focus-visible]:ring-2',
                role === r.value ? 'border-primary bg-primary/5' : 'hover:bg-muted',
              )}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={role === r.value}
                onChange={() => setRole(r.value)}
                className="sr-only"
              />
              <span className="block font-medium">{r.label}</span>
              <span className="text-muted-foreground mt-0.5 block text-xs">{r.hint}</span>
            </label>
          ))}
        </fieldset>
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" required maxLength={80} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="text-muted-foreground text-xs">
            At least 8 characters, with a letter and a number.
          </p>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
        <p className="text-muted-foreground text-center text-xs">
          By signing up you agree to our{' '}
          <Link href="/terms" className="underline underline-offset-2">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthCard>
  )
}
