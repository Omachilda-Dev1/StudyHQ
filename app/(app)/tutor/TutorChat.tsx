'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp, RotateCcw, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Markdown } from '@/components/Markdown'
import { LogoMark } from '@/components/brand/Logo'
import { SUBJECT_GROUPS } from '@/lib/constants/exams'
import { cn } from '@/lib/utils'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const STORAGE_KEY = 'studyhq.tutor.v1'

const STARTERS = [
  'Explain the difference between mitosis and meiosis',
  'How do I solve quadratic equations by completing the square?',
  'What is the mole concept? Give a worked example',
  'Give me 3 tips for the JAMB Use of English paper',
]

export function TutorChat({ name }: { name: string | null }) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [subject, setSubject] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Restore this tab's conversation (kept only in the browser).
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage
      if (saved) setMessages(JSON.parse(saved) as Message[])
    } catch {
      // ignore corrupt storage
    }
  }, [])
  useEffect(() => {
    if (!streaming) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)))
    endRef.current?.scrollIntoView({ block: 'end', behavior: streaming ? 'auto' : 'smooth' })
  }, [messages, streaming])

  async function send(text: string) {
    const content = text.trim()
    if (!content || streaming) return
    setError(null)
    const history: Message[] = [...messages, { role: 'user', content }]
    setMessages([...history, { role: 'assistant', content: '' }])
    setInput('')
    setStreaming(true)

    const controller = new AbortController()
    abortRef.current = controller
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history.slice(-16).map((m) => ({ ...m, content: m.content.slice(0, 4000) })),
          subject: subject || undefined,
        }),
        signal: controller.signal,
      })
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}))
        throw new Error((data as { error?: string }).error ?? 'The tutor is unavailable right now. Please try again.')
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let acc = ''
      for (;;) {
        const { value, done } = await reader.read()
        if (done) break
        acc += decoder.decode(value, { stream: true })
        setMessages((m) => [...m.slice(0, -1), { role: 'assistant', content: acc }])
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setMessages((m) => (m.at(-1)?.content ? m : m.slice(0, -2)))
      } else {
        setMessages((m) => m.slice(0, -2))
        setInput(content)
        setError((err as Error).message.includes('fetch') ? 'You appear to be offline.' : (err as Error).message)
      }
    } finally {
      setStreaming(false)
      abortRef.current = null
      inputRef.current?.focus()
    }
  }

  function reset() {
    abortRef.current?.abort()
    setMessages([])
    setError(null)
    sessionStorage.removeItem(STORAGE_KEY)
  }

  const empty = messages.length === 0

  return (
    <div className="container-page flex max-w-3xl flex-col py-6" style={{ minHeight: 'calc(100dvh - 4rem - 6rem)' }}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">AI tutor</h1>
          <p className="text-muted-foreground text-sm">
            Ask anything from your syllabus. Answers can contain mistakes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="tutor-subject" className="sr-only">
            Subject focus
          </label>
          <select
            id="tutor-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="border-input bg-background h-9 max-w-40 rounded-md border px-2 text-sm"
          >
            <option value="">Any subject</option>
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
          {!empty && (
            <Button variant="ghost" size="icon" onClick={reset} aria-label="Start a new conversation">
              <RotateCcw />
            </Button>
          )}
        </div>
      </div>

      <div className="mt-6 flex-1" aria-live="polite" aria-busy={streaming}>
        {empty ? (
          <div className="py-10 text-center">
            <LogoMark className="mx-auto size-12" />
            <p className="mt-4 text-lg font-medium">
              {name ? `Hi ${name}, what are we studying?` : 'What are we studying?'}
            </p>
            <div className="mx-auto mt-6 grid max-w-xl gap-2 sm:grid-cols-2">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => void send(s)}
                  className="bg-card hover:bg-muted rounded-lg border px-4 py-3 text-left text-sm transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ol className="space-y-6">
            {messages.map((m, i) => (
              <li key={i} className={cn('flex', m.role === 'user' ? 'justify-end' : 'gap-3')}>
                {m.role === 'assistant' && <LogoMark className="size-7 shrink-0" />}
                <div
                  className={cn(
                    'text-[15px]',
                    m.role === 'user'
                      ? 'bg-primary text-primary-foreground max-w-[85%] rounded-2xl rounded-br-md px-4 py-2.5 whitespace-pre-wrap'
                      : 'min-w-0 flex-1 pt-0.5',
                  )}
                >
                  {m.role === 'assistant' ? (
                    m.content ? (
                      <Markdown>{m.content}</Markdown>
                    ) : (
                      <span className="inline-flex gap-1 py-2" aria-label="Tutor is typing">
                        <span className="bg-muted-foreground size-1.5 animate-bounce rounded-full [animation-delay:-0.3s]" />
                        <span className="bg-muted-foreground size-1.5 animate-bounce rounded-full [animation-delay:-0.15s]" />
                        <span className="bg-muted-foreground size-1.5 animate-bounce rounded-full" />
                      </span>
                    )
                  ) : (
                    m.content
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          void send(input)
        }}
        className="sticky bottom-20 mt-6 md:bottom-4"
      >
        {error && (
          <p role="alert" className="bg-danger-soft text-danger mb-2 rounded-md px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <div className="bg-card focus-within:ring-ring/30 flex items-end gap-2 rounded-2xl border p-2 shadow-lg shadow-black/5 focus-within:ring-[3px]">
          <label htmlFor="tutor-input" className="sr-only">
            Message the tutor
          </label>
          <textarea
            id="tutor-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                void send(input)
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder="Ask a question…"
            className="[field-sizing:content] max-h-40 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] outline-none"
          />
          {streaming ? (
            <Button
              type="button"
              size="icon"
              variant="secondary"
              onClick={() => abortRef.current?.abort()}
              aria-label="Stop"
            >
              <Square className="fill-current" />
            </Button>
          ) : (
            <Button type="submit" size="icon" disabled={!input.trim()} aria-label="Send">
              <ArrowUp />
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
