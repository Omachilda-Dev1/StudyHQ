import { History } from 'lucide-react'
import type { ClientQuestion, ClientSession } from '@/lib/sessions'

/** "JAMB 2019" for past questions, "Sample question" for built-in fallbacks, nothing for AI questions. */
export function QuestionOriginBadge({ question }: { question: Pick<ClientQuestion, 'pastPaper' | 'sample'> }) {
  if (question.pastPaper) {
    return (
      <span className="bg-highlight-soft text-highlight inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold">
        <History className="size-3" aria-hidden="true" />
        {question.pastPaper.exam}
        {question.pastPaper.year ? ` ${question.pastPaper.year}` : ''}
        <span className="sr-only"> past question</span>
      </span>
    )
  }
  if (question.sample) {
    return (
      <span className="bg-muted text-muted-foreground inline-flex rounded-full px-2 py-0.5 text-xs font-medium">
        Sample question
      </span>
    )
  }
  return null
}

/** Credit line the past-questions provider requires on its free plan. */
export function PastQuestionCredit({ attribution }: { attribution: ClientSession['attribution'] }) {
  if (!attribution) return null
  return (
    <p className="text-muted-foreground mt-4 text-center text-xs">
      <a
        href={attribution.href}
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-foreground underline underline-offset-2"
      >
        {attribution.text}
      </a>
    </p>
  )
}
