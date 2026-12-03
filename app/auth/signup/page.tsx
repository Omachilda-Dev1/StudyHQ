import type { Metadata } from 'next'
import { safeNextPath } from '@/lib/validation'
import { SignupForm } from './SignupForm'

export const metadata: Metadata = { title: 'Create your account' }

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  return <SignupForm next={safeNextPath(next)} />
}
