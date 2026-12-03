import { route, readJson, requireApiUser, json } from '@/lib/api'
import { profileUpdateSchema } from '@/lib/validation'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

/** PATCH /api/profile — update the signed-in user's editable profile fields (RLS-enforced). */
export const PATCH = route(async (request) => {
  const user = await requireApiUser()
  const input = await readJson(request, profileUpdateSchema)
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: input.fullName,
      role: input.role,
      level: input.level,
      exam_board: input.examBoard,
      subjects: input.subjects,
    })
    .eq('id', user.id)
    .select('id, full_name, role, level, exam_board, subjects')
    .single()
  if (error) throw error
  await supabase.auth.updateUser({ data: { full_name: input.fullName } })
  return json(data)
})
