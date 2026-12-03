'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthCard, FormError, friendlyAuthError } from '@/components/auth/AuthCard'
import { createClient } from '@/lib/supabase/client'

export default function ResetPasswordPage() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const password = String(form.get('password'))
    if (password !== String(form.get('confirm'))) return setError('The two passwords don’t match.')
    if (password.length < 8 || !/[a-z]/i.test(password) || !/\d/.test(password)) {
      return setError('Use at least 8 characters, including a letter and a number.')
    }
    setPending(true)
    setError(null)
    const { error } = await createClient().auth.updateUser({ password })
    setPending(false)
    if (error) {
      setError(
        /session/i.test(error.message)
          ? 'This reset link has expired. Request a new one.'
          : friendlyAuthError(error.message),
      )
      return
    }
    toast.success('Password updated')
    router.replace('/dashboard')
    router.refresh()
  }

  return (
    <AuthCard
      title="Choose a new password"
      footer={
        <Link href="/auth/forgot-password" className="text-primary font-medium hover:underline">
          Request a new link
        </Link>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError message={error} />
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm">Confirm password</Label>
          <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={pending}>
          {pending ? 'Saving…' : 'Update password'}
        </Button>
      </form>
    </AuthCard>
  )
}
