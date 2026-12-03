import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path d="M9 11.5 16 8l7 3.5-7 3.5-7-3.5Z" className="fill-primary-foreground" />
      <path
        d="M11.5 14.2v4.3c0 1.6 2 3 4.5 3s4.5-1.4 4.5-3v-4.3L16 16.5l-4.5-2.3Z"
        className="fill-primary-foreground"
        opacity="0.85"
      />
      <circle cx="23" cy="20.5" r="1.6" className="fill-highlight" />
    </svg>
  )
}

export function Logo({ href = '/', className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn('flex items-center gap-2.5 font-semibold tracking-tight', className)}>
      <LogoMark />
      <span className="text-lg">StudyHQ</span>
    </Link>
  )
}
