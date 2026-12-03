import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { href: '/practice', label: 'Practice tests' },
      { href: '/tutor', label: 'AI tutor' },
      { href: '/arena', label: 'Study Arena' },
      { href: '/parent', label: 'For parents' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/about', label: 'About' },
      { href: '/contact', label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy policy' },
      { href: '/terms', label: 'Terms of service' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="bg-card/40 border-t">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Logo />
          <p className="text-muted-foreground max-w-xs text-sm">
            Exam practice for JAMB, WAEC and NECO candidates, with every answer explained.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-sm font-semibold">{col.title}</h2>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-muted-foreground hover:text-foreground text-sm transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="container-page text-muted-foreground flex flex-col gap-2 py-5 text-xs sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} StudyHQ. Made in Nigeria.</p>
          <p>StudyHQ is not affiliated with JAMB, WAEC or NECO.</p>
        </div>
      </div>
    </footer>
  )
}
