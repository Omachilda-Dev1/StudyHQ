/** "Chioma Okafor" → "Chioma O." — used anywhere other students can see a name. */
export function publicName(fullName: string | null | undefined): string {
  const parts = (fullName ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'Student'
  if (parts.length === 1) return parts[0]
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`
}

export function firstName(fullName: string | null | undefined, email?: string | null): string {
  const first = (fullName ?? '').trim().split(/\s+/)[0]
  if (first) return first
  return email?.split('@')[0] ?? 'there'
}

export function initials(fullName: string | null | undefined): string {
  const parts = (fullName ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'S'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}
