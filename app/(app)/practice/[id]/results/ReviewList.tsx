'use client'

import { useState } from 'react'
import { Check, ChevronDown, Minus, X } from 'lucide-react'
import { OptionButton, type OptionState } from '@/components/practice/OptionButton'
import { ExplainMore } from '@/components/practice/ExplainMore'
import { cn } from '@/lib/utils'
import type { ClientQuestion, ClientSession } from '@/lib/sessions'
import { PastQuestionCredit, QuestionOriginBadge } from '@/components/practice/QuestionOrigin'

const LETTERS = ['A', 'B', 'C', 'D'] as const

export function ReviewList({
  sessionId,
  questions,
  attribution,
}: {
  sessionId: string
  questions: ClientQuestion[]
  attribution: ClientSession['attribution']
}) {
  const [filter, setFilter] = useState<'all' | 'wrong'>('all')
  const wrong = questions.filter((q) => !q.isCorrect)
  const shown = filter === 'all' ? questions : wrong

  return (
    <section className="bg-card rounded-xl border p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">Review your answers</h2>
        <div role="tablist" aria-label="Filter questions" className="bg-muted inline-flex rounded-lg p-1 text-sm">
          {(
            [
              ['all', `All (${questions.length})`],
              ['wrong', `To review (${wrong.length})`],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              role="tab"
              aria-selected={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                'rounded-md px-3 py-1.5 font-medium transition-colors',
                filter === value ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="text-muted-foreground py-6 text-center text-sm">Nothing to review — every answer was right.</p>
      ) : (
        <ol className="divide-y">
          {shown.map((q) => (
            <li key={q.position}>
              <details className="group py-3 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-start gap-3 rounded-md">
                  <span
                    className={cn(
                      'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full',
                      q.userAnswer === null
                        ? 'bg-muted text-muted-foreground'
                        : q.isCorrect
                          ? 'bg-success-soft text-success'
                          : 'bg-danger-soft text-danger',
                    )}
                    aria-label={q.userAnswer === null ? 'Not answered' : q.isCorrect ? 'Correct' : 'Incorrect'}
                  >
                    {q.userAnswer === null ? (
                      <Minus className="size-3.5" />
                    ) : q.isCorrect ? (
                      <Check className="size-3.5" />
                    ) : (
                      <X className="size-3.5" />
                    )}
                  </span>
                  <span className="flex-1 text-sm leading-relaxed">
                    <span className="text-muted-foreground">{q.position + 1}. </span>
                    {q.question}
                    {(q.pastPaper || q.sample) && (
                      <span className="ml-2 align-middle">
                        <QuestionOriginBadge question={q} />
                      </span>
                    )}
                  </span>
                  <ChevronDown className="text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-3 space-y-2 pl-9">
                  {q.options.map((text, i) => {
                    const letter = LETTERS[i]
                    let state: OptionState = 'idle'
                    if (letter === q.correctAnswer) state = q.userAnswer === letter ? 'correct' : 'missed'
                    else if (letter === q.userAnswer) state = 'wrong'
                    return <OptionButton key={letter} letter={letter} text={text} state={state} disabled />
                  })}
                  {q.explanation && (
                    <p className="text-muted-foreground pt-2 text-sm leading-relaxed">{q.explanation}</p>
                  )}
                  <ExplainMore sessionId={sessionId} position={q.position} />
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
      <PastQuestionCredit attribution={attribution} />
    </section>
  )
}
