import { Logo } from '@/components/brand/Logo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { DesktopNav, MobileNav } from '@/components/app/AppNav'
import { UserMenu } from '@/components/app/UserMenu'
import { getProfile, requireUser } from '@/lib/supabase/server'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const profile = await getProfile()
  const role = profile?.role ?? 'student'
  const name = profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? null

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-background/90 sticky top-0 z-40 border-b backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Logo href={role === 'parent' ? '/parent' : '/dashboard'} />
            <DesktopNav role={role} />
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <UserMenu name={name} email={user.email ?? null} />
          </div>
        </div>
      </header>
      <main id="main" className="flex-1 pb-24 md:pb-12">
        {children}
      </main>
      <MobileNav role={role} />
    </div>
  )
}
