'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Clock, Flag, Lightbulb } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { OptionButton, type OptionState } from '@/components/practice/OptionButton'
import { ExplainMore } from '@/components/practice/ExplainMore'
import { PastQuestionCredit, QuestionOriginBadge } from '@/components/practice/QuestionOrigin'
import { PreparingOverlay } from '@/components/practice/fields'
import { examBoardLabel, subjectLabel } from '@/lib/constants/exams'
import { formatClock } from '@/lib/scoring'
import { FetchError, postJson } from '@/lib/fetcher'
import { cn } from '@/lib/utils'
import { useServerClock } from '@/hooks/use-server-clock'
import type { ClientQuestion, ClientSession } from '@/lib/sessions'

const LETTERS = ['A', 'B', 'C', 'D'] as const
type Letter = (typeof LETTERS)[number]

export function TestRunner({ initial }: { initial: ClientSession }) {
  const router = useRouter()
  const isExam = initial.mode === 'exam'
  const [questions, setQuestions] = useState<ClientQuestion[]>(initial.questions)
  const [index, setIndex] = useState(() => {
    const firstOpen = initial.questions.findIndex((q) => q.userAnswer === null)
    return firstOpen === -1 ? 0 : firstOpen
  })
  const [draft, setDraft] = useState<Letter | null>(null) // practice: picked but not yet checked
  const [saving, setSaving] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [flags, setFlags] = useState<Set<number>>(new Set())
  const submittedRef = useRef(false)

  const question = questions[index]
  const answeredCount = questions.filter((q) => q.userAnswer !== null).length
  const revealed = question.correctAnswer !== undefined

  const submit = useCallback(async () => {
    if (submittedRef.current) return
    submittedRef.current = true
    setSubmitting(true)
    try {
      const res = await postJson<{ roomCode: string | null }>(`/api/sessions/${initial.id}/submit`)
      router.replace(res.roomCode ? `/arena/${res.roomCode}` : `/practice/${initial.id}/results`)
      router.refresh()
    } catch (err) {
      submittedRef.current = false
      setSubmitting(false)
      toast.error((err as Error).message)
    }
  }, [initial.id, router])

  // Server-synced clock; auto-submits when time runs out.
  const now = useServerClock(initial.serverNow, initial.deadlineAt, () => void submit())
  const deadline = initial.deadlineAt ? Date.parse(initial.deadlineAt) : null
  const remaining = deadline ? Math.max(0, Math.round((deadline - now) / 1000)) : null
  const elapsed = Math.max(0, Math.round((now - Date.parse(initial.startedAt)) / 1000))

  // Warn before leaving an unfinished timed test.
  useEffect(() => {
    if (!isExam) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!submittedRef.current) e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isExam])

  const go = useCallback(
    (i: number) => {
      setIndex(Math.min(Math.max(i, 0), questions.length - 1))
      setDraft(null)
    },
    [questions.length],
  )

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof FetchError && (err.code === 'expired' || err.code === 'completed')) {
        toast.info((err as Error).message)
        void submit()
        return
      }
      toast.error((err as Error).message)
    },
    [submit],
  )

  const saveAnswer = useCallback(
    async (position: number, answer: Letter) => {
      setSaving(true)
      const previous = questions[position]
      if (isExam) setQuestions((qs) => qs.map((q) => (q.position === position ? { ...q, userAnswer: answer } : q)))
      try {
        const res = await postJson<{ question: ClientQuestion }>(`/api/sessions/${initial.id}/answer`, {
          position,
          answer,
        })
        setQuestions((qs) => qs.map((q) => (q.position === position ? res.question : q)))
        if (!isExam) setDraft(null)
      } catch (err) {
        if (isExam) setQuestions((qs) => qs.map((q) => (q.position === position ? previous : q)))
        handleError(err)
      } finally {
        setSaving(false)
      }
    },
    [handleError, initial.id, isExam, questions],
  )

  const choose = useCallback(
    (letter: Letter) => {
      if (submitting) return
      if (isExam) void saveAnswer(question.position, letter)
      else if (!revealed) setDraft(letter)
    },
    [isExam, question.position, revealed, saveAnswer, submitting],
  )

  const isLast = index === questions.length - 1
  const primaryAction = useCallback(() => {
    if (!isExam && !revealed) {
      if (draft) void saveAnswer(question.position, draft)
      return
    }
    if (isLast) setConfirmOpen(true)
    else go(index + 1)
  }, [draft, go, index, isExam, isLast, question.position, revealed, saveAnswer])

  // Keyboard: A–D or 1–4 pick, Enter confirms, arrows navigate.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (confirmOpen || e.metaKey || e.ctrlKey || e.altKey) return
      if ((e.target as HTMLElement)?.closest('input, textarea, select')) return
      const k = e.key.toUpperCase()
      const pick =
        LETTERS.indexOf(k as Letter) >= 0
          ? (k as Letter)
          : ['1', '2', '3', '4'].includes(k)
            ? LETTERS[Number(k) - 1]
            : null
      if (pick) {
        e.preventDefault()
        choose(pick)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        primaryAction()
      } else if (e.key === 'ArrowRight' && (isExam || revealed)) go(index + 1)
      else if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [choose, confirmOpen, go, index, isExam, primaryAction, revealed])

  function optionState(letter: Letter): OptionState {
    if (revealed) {
      if (letter === question.correctAnswer) return question.userAnswer === letter ? 'correct' : 'missed'
      if (letter === question.userAnswer) return 'wrong'
      return 'idle'
    }
    const selected = isExam ? question.userAnswer : draft
    return selected === letter ? 'selected' : 'idle'
  }

  const lowTime = remaining !== null && remaining <= 60
  const unanswered = questions.length - answeredCount

  return (
    <div className="container-page max-w-3xl py-6">
      {submitting && <PreparingOverlay title="Submitting…" body="Marking your answers." />}

      {/* Status bar */}
      <div className="bg-background/95 sticky top-16 z-30 -mx-4 border-b px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-4">
        <div className="flex items-center justify-between gap-3 text-sm">
          <div className="min-w-0">
            <p className="truncate font-medium">
              {examBoardLabel(initial.examBoard)} {subjectLabel(initial.subject)}
              {initial.topic && <span className="text-muted-foreground"> · {initial.topic}</span>}
            </p>
            <p className="text-muted-foreground text-xs">
              Question {index + 1} of {questions.length} · {answeredCount} answered
            </p>
          </div>
          <div
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 font-mono text-sm tabular-nums',
              lowTime ? 'bg-danger-soft text-danger' : 'bg-muted',
            )}
            role="timer"
            aria-label={remaining !== null ? `${formatClock(remaining)} remaining` : `${formatClock(elapsed)} elapsed`}
          >
            <Clock className="size-3.5" />
            {remaining !== null ? formatClock(remaining) : formatClock(elapsed)}
          </div>
        </div>
        <div className="bg-muted mt-2.5 h-1.5 overflow-hidden rounded-full" aria-hidden="true">
          <div
            className="bg-primary h-full rounded-full transition-[width] duration-300"
            style={{ width: `${(answeredCount / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <section aria-labelledby="question-text" className="bg-card mt-6 rounded-xl border p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <QuestionOriginBadge question={question} />
            {!(question.pastPaper && question.topic === 'General') && (
              <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">{question.topic}</p>
            )}
          </div>
          {isExam && (
            <button
              type="button"
              onClick={() =>
                setFlags((f) => {
                  const n = new Set(f)
                  if (n.has(index)) n.delete(index)
                  else n.add(index)
                  return n
                })
              }
              aria-pressed={flags.has(index)}
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors',
                flags.has(index) ? 'bg-highlight-soft text-highlight' : 'text-muted-foreground hover:bg-muted',
              )}
            >
              <Flag className="size-3.5" /> {flags.has(index) ? 'Flagged' : 'Flag for review'}
            </button>
          )}
        </div>
        <h1 id="question-text" className="mt-3 text-lg leading-relaxed font-medium sm:text-xl">
          {question.question}
        </h1>

        <div role="radiogroup" aria-labelledby="question-text" className="mt-6 space-y-2.5">
          {question.options.map((text, i) => (
            <OptionButton
              key={LETTERS[i]}
              letter={LETTERS[i]}
              text={text}
              state={optionState(LETTERS[i])}
              disabled={revealed || submitting || (saving && !isExam)}
              onSelect={() => choose(LETTERS[i])}
            />
          ))}
        </div>

        {revealed && (
          <div
            className={cn('mt-6 rounded-lg p-4', question.isCorrect ? 'bg-success-soft' : 'bg-danger-soft')}
            aria-live="polite"
          >
            <p className={cn('font-semibold', question.isCorrect ? 'text-success' : 'text-danger')}>
              {question.isCorrect ? 'Correct!' : `Not quite — the answer is ${question.correctAnswer}.`}
            </p>
            {question.explanation && (
              <p className="mt-1.5 flex gap-2 text-sm leading-relaxed">
                <Lightbulb className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                <span>{question.explanation}</span>
              </p>
            )}
            <ExplainMore key={question.position} sessionId={initial.id} position={question.position} />
          </div>
        )}
      </section>

      {/* Navigation */}
      <div className="mt-5 flex items-center gap-3">
        <Button variant="outline" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous question">
          <ChevronLeft /> <span className="hidden sm:inline">Previous</span>
        </Button>
        <div className="flex-1" />
        {isExam && !isLast && (
          <Button variant="ghost" onClick={() => setConfirmOpen(true)}>
            Submit
          </Button>
        )}
        <Button
          onClick={primaryAction}
          disabled={submitting || saving || (!isExam && !revealed && !draft)}
          className="min-w-32"
        >
          {!isExam && !revealed ? (
            saving ? (
              'Checking…'
            ) : (
              'Check answer'
            )
          ) : isLast ? (
            'Finish test'
          ) : (
            <>
              Next <ChevronRight />
            </>
          )}
        </Button>
      </div>
      <p className="text-muted-foreground mt-3 hidden text-center text-xs sm:block">
        Tip: press A–D to choose, Enter to {isExam ? 'go next' : 'check'}, ← → to move between questions.
      </p>
      <PastQuestionCredit attribution={initial.attribution} />

      {/* Exam palette */}
      {isExam && (
        <nav aria-label="Questions" className="bg-card mt-8 rounded-xl border p-4">
          <p className="mb-3 text-sm font-medium">Jump to question</p>
          <ol className="grid grid-cols-8 gap-1.5 sm:grid-cols-10">
            {questions.map((q, i) => (
              <li key={q.position}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Question ${i + 1}${q.userAnswer ? ', answered' : ''}${flags.has(i) ? ', flagged' : ''}`}
                  aria-current={i === index ? 'step' : undefined}
                  className={cn(
                    'relative grid h-9 w-full place-items-center rounded-md border text-xs font-medium tabular-nums transition-colors',
                    q.userAnswer ? 'border-primary/40 bg-primary/10' : 'hover:bg-muted',
                    i === index && 'ring-primary ring-2',
                  )}
                >
                  {i + 1}
                  {flags.has(i) && <span className="bg-highlight absolute top-0.5 right-0.5 size-1.5 rounded-full" />}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit your test?</AlertDialogTitle>
            <AlertDialogDescription>
              {unanswered > 0
                ? `You have ${unanswered} unanswered ${unanswered === 1 ? 'question' : 'questions'}. Unanswered questions score zero.`
                : 'You’ve answered every question. You won’t be able to change your answers after submitting.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep working</AlertDialogCancel>
            <AlertDialogAction onClick={() => void submit()}>Submit test</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
