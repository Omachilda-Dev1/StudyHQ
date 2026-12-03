import type { Metadata } from 'next'
import { safeNextPath } from '@/lib/validation'
import { LoginForm } from './LoginForm'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { next, error } = await searchParams
  return (
    <LoginForm
      next={safeNextPath(next)}
      initialError={error === 'link_expired' ? 'That link has expired or was already used. Please try again.' : null}
    />
  )
}
