'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ChoiceChips, PreparingOverlay, SubjectSelect } from '@/components/practice/fields'
import { FormError } from '@/components/auth/AuthCard'
import {
  DIFFICULTIES,
  EXAM_BOARDS,
  MODES,
  PAST_QUESTION_YEARS,
  QUESTION_COUNTS,
  QUESTION_SOURCES,
  SECONDS_PER_QUESTION,
  examBoardLabel,
  type QuestionSourceChoice,
} from '@/lib/constants/exams'
import { supportsPastQuestions } from '@/lib/past-questions/map'
import { postJson } from '@/lib/fetcher'

type Mode = 'practice' | 'exam'
type Difficulty = 'easy' | 'medium' | 'hard' | 'mixed'

interface CreateResponse {
  id: string
  delivered: number
  requested: number
  source: string
  counts: { past: number; ai: number; fallback: number }
}

const selectClass =
  'border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-10 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]'

/** Explains, in plain words, when the test isn't exactly what the student asked for. */
function announce(res: CreateResponse, wanted: QuestionSourceChoice) {
  const { past, fallback } = res.counts
  if (fallback === res.delivered) {
    toast.warning('Our question service is unavailable right now, so this test uses sample questions.')
  } else if (wanted !== 'ai' && past === 0) {
    toast.info('No past questions matched these settings, so this test uses AI-written questions.')
  } else if (wanted === 'past' && past < res.delivered) {
    toast.info(`We found ${past} past questions; the other ${res.delivered - past} are AI-written.`)
  } else if (fallback > 0) {
    toast.info(`${fallback} of these are sample questions because our AI is busy.`)
  }
  if (res.delivered < res.requested) toast.info(`We prepared ${res.delivered} questions for this one.`)
}

export function SetupForm({
  defaults,
}: {
  defaults: { subject: string; examBoard: string; topic: string; level?: string }
}) {
  const router = useRouter()
  const [examBoard, setExamBoard] = useState(defaults.examBoard)
  const [subject, setSubject] = useState(defaults.subject)
  const [topic, setTopic] = useState(defaults.topic)
  const [source, setSource] = useState<QuestionSourceChoice>(defaults.topic ? 'ai' : 'past')
  const [year, setYear] = useState('')
  const [mode, setMode] = useState<Mode>('practice')
  const [count, setCount] = useState<number>(20)
  const [difficulty, setDifficulty] = useState<Difficulty>('mixed')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pastAvailable = supportsPastQuestions(examBoard)
  const effectiveSource: QuestionSourceChoice = pastAvailable ? source : 'ai'
  const usesPast = effectiveSource !== 'ai'

  async function start(e: React.FormEvent) {
    e.preventDefault()
    if (!subject) return setError('Choose a subject to continue.')
    setPending(true)
    setError(null)
    try {
      const res = await postJson<CreateResponse>('/api/sessions', {
        subject,
        examBoard,
        level: defaults.level,
        topic: topic.trim() || undefined,
        difficulty,
        count,
        mode,
        source: effectiveSource,
        year: usesPast && year ? Number(year) : undefined,
      })
      announce(res, effectiveSource)
      router.push(`/practice/${res.id}`)
    } catch (err) {
      setError((err as Error).message)
      setPending(false)
    }
  }

  return (
    <form onSubmit={start} className="bg-card space-y-7 rounded-xl border p-5 sm:p-7">
      {pending && (
        <PreparingOverlay
          title="Preparing your questions…"
          body={
            usesPast
              ? 'Pulling past questions and checking them. This usually takes 3–15 seconds.'
              : 'Our AI is writing and checking them. This usually takes 5–20 seconds.'
          }
        />
      )}
      <FormError message={error} />

      <ChoiceChips
        legend="Exam"
        name="examBoard"
        options={EXAM_BOARDS.map((b) => ({ value: b.value as string, label: b.label }))}
        value={examBoard}
        onChange={setExamBoard}
        columns="grid-cols-2 sm:grid-cols-4"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="subject">Subject</Label>
          <SubjectSelect id="subject" value={subject} onChange={setSubject} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="topic">
            Topic <span className="text-muted-foreground font-normal">(optional)</span>
          </Label>
          <Input
            id="topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            maxLength={80}
            placeholder="e.g. Genetics, Logarithms"
            aria-describedby={topic && usesPast ? 'topic-hint' : undefined}
          />
          {topic.trim() && usesPast && (
            <p id="topic-hint" className="text-muted-foreground text-xs">
              Past questions can’t be filtered by topic yet, so a topic gives you AI-written questions.
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <ChoiceChips
          legend="Questions"
          name="source"
          options={QUESTION_SOURCES.map((s) => ({
            value: s.value as QuestionSourceChoice,
            label: s.label,
            description:
              s.value !== 'ai' && !pastAvailable ? `Not available for ${examBoardLabel(examBoard)}` : s.description,
            disabled: s.value !== 'ai' && !pastAvailable,
          }))}
          value={effectiveSource}
          onChange={setSource}
          columns="grid-cols-1 sm:grid-cols-3"
        />
        {usesPast && (
          <div className="max-w-56 space-y-2">
            <Label htmlFor="year">Exam year</Label>
            <select id="year" value={year} onChange={(e) => setYear(e.target.value)} className={selectClass}>
              <option value="">Any year</option>
              {PAST_QUESTION_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <ChoiceChips
        legend="Mode"
        name="mode"
        options={MODES.map((m) => ({ value: m.value as Mode, label: m.label, description: m.description }))}
        value={mode}
        onChange={setMode}
        columns="grid-cols-1 sm:grid-cols-2"
      />

      <ChoiceChips
        legend="Number of questions"
        name="count"
        options={QUESTION_COUNTS.map((n) => ({
          value: n as number,
          label: `${n}`,
          description: mode === 'exam' ? `${(n * SECONDS_PER_QUESTION) / 60} min` : undefined,
        }))}
        value={count}
        onChange={setCount}
        columns="grid-cols-5"
      />

      {effectiveSource !== 'past' && (
        <ChoiceChips
          legend={effectiveSource === 'mixed' ? 'Difficulty of AI questions' : 'Difficulty'}
          name="difficulty"
          options={DIFFICULTIES.map((d) => ({
            value: d.value as Difficulty,
            label: d.label,
            description: d.description,
          }))}
          value={difficulty}
          onChange={setDifficulty}
        />
      )}

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>
        {mode === 'exam' ? 'Start timed exam' : 'Start practice'}
      </Button>
    </form>
  )
}
