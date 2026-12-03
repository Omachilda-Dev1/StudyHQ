'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { FormError } from '@/components/auth/AuthCard'
import { PreparingOverlay, SubjectSelect } from '@/components/practice/fields'
import { DIFFICULTIES, EXAM_BOARDS, PAST_QUESTION_YEARS, QUESTION_SOURCES } from '@/lib/constants/exams'
import { postJson } from '@/lib/fetcher'

const selectClass =
  'h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50'

export function CreateRoomForm() {
  const router = useRouter()
  const [subject, setSubject] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (!subject) return setError('Choose a subject.')
    setPending(true)
    setError(null)
    try {
      const { code } = await postJson<{ code: string }>('/api/rooms', {
        subject,
        examBoard: f.get('examBoard'),
        topic: String(f.get('topic') ?? '').trim() || undefined,
        difficulty: f.get('difficulty'),
        count: Number(f.get('count')),
        minutes: Number(f.get('minutes')),
        source: f.get('source'),
        year: f.get('year') ? Number(f.get('year')) : undefined,
      })
      router.push(`/arena/${code}`)
    } catch (err) {
      setError((err as Error).message)
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {pending && <PreparingOverlay title="Setting up your room…" body="Writing the questions everyone will answer." />}
      <FormError message={error} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="room-board">Exam</Label>
          <select id="room-board" name="examBoard" defaultValue="jamb" className={selectClass}>
            {EXAM_BOARDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="room-subject">Subject</Label>
          <SubjectSelect id="room-subject" value={subject} onChange={setSubject} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="room-topic">
          Topic <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Input id="room-topic" name="topic" maxLength={80} placeholder="e.g. Organic chemistry" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="room-source">Questions</Label>
          <select id="room-source" name="source" defaultValue="past" className={selectClass}>
            {QUESTION_SOURCES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="room-year">Past-question year</Label>
          <select id="room-year" name="year" defaultValue="" className={selectClass}>
            <option value="">Any year</option>
            {PAST_QUESTION_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="room-count">Questions</Label>
          <select id="room-count" name="count" defaultValue="10" className={selectClass}>
            {[5, 10, 15, 20, 30].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="room-minutes">Minutes</Label>
          <select id="room-minutes" name="minutes" defaultValue="10" className={selectClass}>
            {[3, 5, 10, 15, 20, 30].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="room-difficulty">Difficulty</Label>
          <select id="room-difficulty" name="difficulty" defaultValue="mixed" className={selectClass}>
            {DIFFICULTIES.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        Create room
      </Button>
    </form>
  )
}

export function JoinRoomForm({ defaultCode = '' }: { defaultCode?: string }) {
  const router = useRouter()
  const [code, setCode] = useState(defaultCode)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)
    try {
      const res = await postJson<{ code: string }>('/api/rooms/join', { code })
      router.push(`/arena/${res.code}`)
      router.refresh()
    } catch (err) {
      setError((err as Error).message)
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <FormError message={error} />
      <div className="flex gap-2">
        <label htmlFor="join-code" className="sr-only">
          Room code
        </label>
        <Input
          id="join-code"
          value={code}
          onChange={(e) =>
            setCode(
              e.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, '')
                .slice(0, 6),
            )
          }
          placeholder="ABC123"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="h-11 font-mono text-lg tracking-[0.3em] uppercase"
        />
        <Button type="submit" className="h-11" disabled={pending || code.length !== 6}>
          {pending ? 'Joining…' : 'Join'}
        </Button>
      </div>
    </form>
  )
}
