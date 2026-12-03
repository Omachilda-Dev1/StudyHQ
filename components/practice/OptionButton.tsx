import { Check, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'missed'

export function OptionButton({
  letter,
  text,
  state,
  disabled,
  onSelect,
}: {
  letter: string
  text: string
  state: OptionState
  disabled?: boolean
  onSelect?: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={state === 'selected' || state === 'correct' || state === 'wrong'}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'focus-visible:ring-ring/50 flex w-full items-start gap-3 rounded-lg border px-3.5 py-3 text-left text-[15px] leading-snug transition-colors outline-none focus-visible:ring-[3px]',
        'disabled:cursor-default',
        state === 'idle' && 'hover:border-foreground/25 hover:bg-muted/60',
        state === 'selected' && 'border-primary bg-primary/5',
        state === 'correct' && 'border-success/60 bg-success-soft',
        state === 'missed' && 'border-success/60 border-dashed',
        state === 'wrong' && 'border-danger/50 bg-danger-soft',
      )}
    >
      <span
        className={cn(
          'bg-background grid size-7 shrink-0 place-items-center rounded-md border text-sm font-semibold',
          state === 'selected' && 'border-primary bg-primary text-primary-foreground',
        )}
      >
        {letter}
      </span>
      <span className="flex-1 pt-0.5">{text}</span>
      {(state === 'correct' || state === 'missed') && (
        <Check className="text-success mt-1 size-4 shrink-0" aria-label="Correct answer" />
      )}
      {state === 'wrong' && <X className="text-danger mt-1 size-4 shrink-0" aria-label="Your answer, incorrect" />}
    </button>
  )
}
