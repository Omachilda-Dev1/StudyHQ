import type { Metadata } from 'next'
import { getProfile } from '@/lib/supabase/server'
import { firstName } from '@/lib/names'
import { TutorChat } from './TutorChat'

export const metadata: Metadata = { title: 'AI tutor' }

export default async function TutorPage() {
  const profile = await getProfile()
  return <TutorChat name={profile?.full_name ? firstName(profile.full_name) : null} />
}
