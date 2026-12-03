import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LogoMark } from '@/components/brand/Logo'

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <LogoMark className="mx-auto size-12" />
        <p className="text-muted-foreground mt-6 font-mono text-sm">404</p>
        <h1 className="mt-2 text-3xl font-semibold">We couldn’t find that page</h1>
        <p className="text-muted-foreground mt-2">The link may be broken, or the test or room may no longer exist.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild>
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}
