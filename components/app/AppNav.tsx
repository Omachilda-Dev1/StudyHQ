'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpenCheck, History, LayoutDashboard, MessageSquareText, Swords, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

const STUDENT_NAV = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/practice', label: 'Practice', icon: BookOpenCheck },
  { href: '/tutor', label: 'Tutor', icon: MessageSquareText },
  { href: '/arena', label: 'Arena', icon: Swords },
  { href: '/history', label: 'History', icon: History },
]

const PARENT_NAV = [
  { href: '/parent', label: 'My students', icon: Users },
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/tutor', label: 'Tutor', icon: MessageSquareText },
]

function itemsFor(role: 'student' | 'parent') {
  return role === 'parent' ? PARENT_NAV : STUDENT_NAV
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function DesktopNav({ role }: { role: 'student' | 'parent' }) {
  const pathname = usePathname()
  return (
    <nav aria-label="App" className="hidden items-center gap-1 md:flex">
      {itemsFor(role).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(pathname, item.href) ? 'page' : undefined}
          className={cn(
            'rounded-md px-3 py-2 text-sm font-medium transition-colors',
            isActive(pathname, item.href)
              ? 'bg-muted text-foreground'
              : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export function MobileNav({ role }: { role: 'student' | 'parent' }) {
  const pathname = usePathname()
  // Hide during a test so students can't tap away by accident.
  if (/^\/practice\/[^/]+$/.test(pathname)) return null
  const items = itemsFor(role)
  return (
    <nav
      aria-label="App"
      className="bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map((item) => {
          const active = isActive(pathname, item.href)
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium',
                  active ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                <item.icon className="size-5" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
