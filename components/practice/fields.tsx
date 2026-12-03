'use client'

import { cn } from '@/lib/utils'
import { SUBJECT_GROUPS } from '@/lib/constants/exams'

/** Accessible single-choice chip group (radio semantics). */
export function ChoiceChips<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  columns,
}: {
  legend: string
  name: string
  options: readonly { value: T; label: string; description?: string; disabled?: boolean }[]
  value: T
  onChange: (v: T) => void
  columns?: string
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      <div className={cn('grid gap-2', columns ?? 'grid-cols-2 sm:grid-cols-4')}>
        {options.map((o) => {
          const checked = o.value === value
          return (
            <label
              key={String(o.value)}
              className={cn(
                'has-[:focus-visible]:ring-ring/50 cursor-pointer rounded-lg border px-3 py-2.5 text-sm transition-colors has-[:focus-visible]:ring-[3px]',
                checked ? 'border-primary bg-primary/5 font-medium' : 'hover:bg-muted',
                o.disabled && 'cursor-not-allowed opacity-50 hover:bg-transparent',
              )}
            >
              <input
                type="radio"
                name={name}
                value={String(o.value)}
                checked={checked}
                disabled={o.disabled}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              <span className="block">{o.label}</span>
              {o.description && (
                <span className="text-muted-foreground mt-0.5 block text-xs font-normal">{o.description}</span>
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export function SubjectSelect({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      required
      className="border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-10 w-full rounded-md border px-3 text-sm outline-none focus-visible:ring-[3px]"
    >
      <option value="" disabled>
        Choose a subject
      </option>
      {SUBJECT_GROUPS.map((g) => (
        <optgroup key={g.label} label={g.label}>
          {g.subjects.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}

export function PreparingOverlay({ title, body }: { title: string; body: string }) {
  return (
    <div
      className="bg-background/80 fixed inset-0 z-50 grid place-items-center p-6 backdrop-blur-sm"
      role="status"
      aria-live="polite"
    >
      <div className="max-w-xs text-center">
        <div className="border-muted border-t-primary mx-auto size-10 animate-spin rounded-full border-4" />
        <p className="mt-5 font-semibold">{title}</p>
        <p className="text-muted-foreground mt-1 text-sm">{body}</p>
      </div>
    </div>
  )
}
