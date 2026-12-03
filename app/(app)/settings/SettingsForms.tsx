'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FormError } from '@/components/auth/AuthCard'
import { ACADEMIC_LEVELS, EXAM_BOARDS, SUBJECT_GROUPS } from '@/lib/constants/exams'
import { postJson } from '@/lib/fetcher'
import { cn } from '@/lib/utils'

const selectClass =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50'

interface ProfileValues {
  fullName: string
  role: 'student' | 'parent'
  level: string | null
  examBoard: string | null
  subjects: string[]
}

export function ProfileForm({ email, initial }: { email: string; initial: ProfileValues }) {
  const router = useRouter()
  const [values, setValues] = useState(initial)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const set = <K extends keyof ProfileValues>(k: K, v: ProfileValues[K]) => setValues((s) => ({ ...s, [k]: v }))

  function toggleSubject(value: string) {
    set(
      'subjects',
      values.subjects.includes(value)
        ? values.subjects.filter((s) => s !== value)
        : [...values.subjects, value].slice(0, 12),
    )
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)
    try {
      await postJson('/api/profile', values, 'PATCH')
      toast.success('Profile saved')
      router.refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FormError message={error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">Full name</Label>
          <Input
            id="fullName"
            value={values.fullName}
            onChange={(e) => set('fullName', e.target.value)}
            maxLength={80}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={email} disabled />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="role">Account type</Label>
          <select
            id="role"
            value={values.role}
            onChange={(e) => set('role', e.target.value as ProfileValues['role'])}
            className={selectClass}
          >
            <option value="student">Student</option>
            <option value="parent">Parent or teacher</option>
          </select>
        </div>
        {values.role === 'student' && (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="level">Class</Label>
              <select
                id="level"
                value={values.level ?? ''}
                onChange={(e) => set('level', e.target.value || null)}
                className={selectClass}
              >
                <option value="">Not set</option>
                {ACADEMIC_LEVELS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="examBoard">Main exam</Label>
              <select
                id="examBoard"
                value={values.examBoard ?? ''}
                onChange={(e) => set('examBoard', e.target.value || null)}
                className={selectClass}
              >
                <option value="">Not set</option>
                {EXAM_BOARDS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </div>

      {values.role === 'student' && (
        <fieldset>
          <legend className="text-sm font-medium">Your subjects</legend>
          <p className="text-muted-foreground mb-3 text-xs">Used to pre-fill new tests. Pick up to 12.</p>
          <div className="space-y-3">
            {SUBJECT_GROUPS.map((g) => (
              <div key={g.label}>
                <p className="text-muted-foreground mb-1.5 text-xs font-medium">{g.label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {g.subjects.map((s) => {
                    const on = values.subjects.includes(s.value)
                    return (
                      <button
                        type="button"
                        key={s.value}
                        aria-pressed={on}
                        onClick={() => toggleSubject(s.value)}
                        className={cn(
                          'rounded-full border px-3 py-1 text-sm transition-colors',
                          on ? 'border-primary bg-primary text-primary-foreground' : 'hover:bg-muted',
                        )}
                      >
                        {s.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      )}

      <Button type="submit" disabled={pending}>
        {pending ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  )
}

export function ParentCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="mt-4 flex items-center gap-3">
      <code className="bg-muted rounded-lg border px-4 py-2 font-mono text-xl tracking-[0.25em]">{code}</code>
      <Button
        variant="outline"
        size="sm"
        onClick={async () => {
          await navigator.clipboard.writeText(code)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
      >
        {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy'}
      </Button>
    </div>
  )
}
