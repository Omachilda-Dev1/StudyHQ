import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { requireUser } from '@/lib/supabase/server'
import { getClientSession } from '@/lib/sessions'
import { ApiError } from '@/lib/api'
import { TestRunner } from './TestRunner'

export const metadata: Metadata = { title: 'Test in progress' }

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!z.string().uuid().safeParse(id).success) notFound()
  const user = await requireUser(`/practice/${id}`)

  let session
  try {
    session = await getClientSession(user.id, id)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound()
    throw err
  }
  if (session.status === 'completed') redirect(`/practice/${id}/results`)

  return <TestRunner initial={session} />
}
