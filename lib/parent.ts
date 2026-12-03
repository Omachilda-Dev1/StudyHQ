import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'
import { ApiError } from '@/lib/api'
import { getStudentStats, type StudentStats } from '@/lib/stats'
import type { Profile } from '@/lib/supabase/types'

export async function linkChild(parentId: string, code: string) {
  const admin = createAdminClient()

  const { data: parent } = await admin.from('profiles').select('role').eq('id', parentId).single()
  if (parent?.role !== 'parent') {
    throw new ApiError(403, 'Switch your account type to "Parent" in Settings to link a student.')
  }

  const { data: child } = await admin
    .from('profiles')
    .select('id, full_name, role')
    .eq('parent_code', code)
    .maybeSingle()
  if (!child || child.role !== 'student') throw new ApiError(404, 'No student found with that code.')
  if (child.id === parentId) throw new ApiError(400, "You can't link your own account.")

  const { error } = await admin.from('parent_links').insert({ parent_id: parentId, child_id: child.id })
  if (error && error.code !== '23505') throw error

  return { childId: child.id as string, name: (child.full_name as string | null) ?? 'Student' }
}

export interface ChildOverview {
  profile: Pick<Profile, 'id' | 'full_name' | 'level' | 'exam_board' | 'daily_streak' | 'last_active_date' | 'total_xp'>
  stats: StudentStats
}

export async function getChildren(parentId: string): Promise<ChildOverview[]> {
  const admin = createAdminClient()
  const { data: links, error } = await admin
    .from('parent_links')
    .select('child_id, created_at')
    .eq('parent_id', parentId)
    .order('created_at')
  if (error) throw error
  if (!links?.length) return []

  const ids = links.map((l) => l.child_id as string)
  const { data: profiles } = await admin
    .from('profiles')
    .select('id, full_name, level, exam_board, daily_streak, last_active_date, total_xp')
    .in('id', ids)

  return Promise.all(
    (profiles ?? []).map(async (p) => ({
      profile: p as ChildOverview['profile'],
      stats: await getStudentStats(admin, p.id as string),
    })),
  )
}
