import type { Metadata } from 'next'
import { PageHeader, Panel } from '@/components/app/ui'
import { createClient, getProfile, requireUser } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { UnlinkButton } from '../parent/ParentForms'
import { ParentCode, ProfileForm } from './SettingsForms'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const user = await requireUser('/settings')
  const profile = await getProfile()
  if (!profile) throw new Error('Profile missing for signed-in user')

  let parents: { id: string; name: string }[] = []
  if (profile.role === 'student') {
    const { data: links } = await (
      await createClient()
    )
      .from('parent_links')
      .select('parent_id')
      .eq('child_id', user.id)
    const ids = (links ?? []).map((l) => l.parent_id as string)
    if (ids.length) {
      // Names of linked parents (the student is a party to these links).
      const { data } = await createAdminClient().from('profiles').select('id, full_name').in('id', ids)
      parents = (data ?? []).map((p) => ({ id: p.id as string, name: (p.full_name as string | null) ?? 'Parent' }))
    }
  }

  return (
    <div className="container-page max-w-2xl space-y-6 py-8">
      <PageHeader title="Settings" />

      <Panel title="Profile">
        <ProfileForm
          email={user.email ?? ''}
          initial={{
            fullName: profile.full_name ?? '',
            role: profile.role,
            level: profile.level,
            examBoard: profile.exam_board,
            subjects: profile.subjects ?? [],
          }}
        />
      </Panel>

      {profile.role === 'student' && (
        <Panel title="Parent access">
          <p className="text-muted-foreground text-sm">
            Share this code with a parent or teacher so they can follow your scores and weak topics. They can’t change
            anything on your account.
          </p>
          <ParentCode code={profile.parent_code} />
          {parents.length > 0 && (
            <div className="mt-5 border-t pt-4">
              <p className="mb-2 text-sm font-medium">People who can see your progress</p>
              <ul className="divide-y">
                {parents.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-2 text-sm">
                    {p.name}
                    <UnlinkButton parentId={p.id} name={p.name} label="Revoke" />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>
      )}

      <Panel title="Account">
        <p className="text-muted-foreground text-sm">
          Signed in as <span className="text-foreground font-medium">{user.email}</span>. To change your password, use{' '}
          <a href="/auth/forgot-password" className="text-primary font-medium hover:underline">
            reset password
          </a>
          . To delete your account and data,{' '}
          <a href="/contact" className="text-primary font-medium hover:underline">
            contact us
          </a>
          .
        </p>
        <form action="/auth/signout" method="post" className="mt-4">
          <button type="submit" className="text-danger text-sm font-medium hover:underline">
            Sign out
          </button>
        </form>
      </Panel>
    </div>
  )
}
