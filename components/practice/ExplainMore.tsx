'use client'

import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Markdown } from '@/components/Markdown'
import { postJson } from '@/lib/fetcher'

export function ExplainMore({ sessionId, position }: { sessionId: string; position: number }) {
  const [text, setText] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function load() {
    setPending(true)
    setError(null)
    try {
      const res = await postJson<{ explanation: string }>('/api/explain', { sessionId, position })
      setText(res.explanation)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setPending(false)
    }
  }

  if (text) {
    return (
      <div className="bg-background mt-3 rounded-lg border p-4 text-sm">
        <p className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
          <Sparkles className="size-3.5" /> Tutor explanation
        </p>
        <Markdown>{text}</Markdown>
      </div>
    )
  }

  return (
    <div className="mt-3">
      <Button type="button" variant="outline" size="sm" onClick={load} disabled={pending}>
        <Sparkles /> {pending ? 'Thinking…' : 'Explain this in more detail'}
      </Button>
      {error && (
        <p role="alert" className="text-danger mt-2 text-sm">
          {error}
        </p>
      )}
    </div>
  )
}
