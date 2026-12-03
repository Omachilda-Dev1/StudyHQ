export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div>
      <div className="mb-6 space-y-2 text-center">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      <div className="bg-card rounded-xl border p-6 shadow-sm">{children}</div>
      {footer && <div className="text-muted-foreground mt-6 text-center text-sm">{footer}</div>}
    </div>
  )
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="border-danger/30 bg-danger-soft text-danger rounded-md border px-3 py-2 text-sm">
      {message}
    </p>
  )
}

/** Turns Supabase auth errors into plain-English messages. */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'That email and password don’t match. Please try again.'
  if (m.includes('email not confirmed'))
    return 'Please confirm your email first. Check your inbox for the link we sent.'
  if (m.includes('already registered') || m.includes('already been registered'))
    return 'An account with this email already exists. Try signing in instead.'
  if (m.includes('password should be') || m.includes('weak password'))
    return 'Choose a stronger password: at least 8 characters with letters and numbers.'
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Too many attempts. Please wait a minute and try again.'
  if (m.includes('fetch')) return 'You appear to be offline. Check your connection and try again.'
  return message
}
