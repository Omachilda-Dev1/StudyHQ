'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Check, Copy, Crown, Hourglass, LogOut, Share2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Panel } from '@/components/app/ui'
import { createClient } from '@/lib/supabase/client'
import { getJson, postJson } from '@/lib/fetcher'
import { examBoardLabel, subjectLabel } from '@/lib/constants/exams'
import { formatClock, formatDuration } from '@/lib/scoring'
import { cn } from '@/lib/utils'
import { useServerClock } from '@/hooks/use-server-clock'
import type { RoomView as RoomState } from '@/lib/rooms'

const POLL_MS = 4000

export function RoomView({ initial }: { initial: RoomState }) {
  const router = useRouter()
  const [room, setRoom] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const redirectedRef = useRef(false)

  const refresh = useCallback(async () => {
    try {
      setRoom(await getJson<RoomState>(`/api/rooms/${initial.code}`))
    } catch (err) {
      if ((err as { status?: number }).status === 404) {
        toast.info('The host closed this room.')
        router.replace('/arena')
      }
    }
  }, [initial.code, router])

  // Live updates: Realtime pushes changes; polling is the safety net.
  useEffect(() => {
    if (room.status === 'completed') return
    const supabase = createClient()
    const channel = supabase
      .channel(`room-${room.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'study_rooms', filter: `id=eq.${room.id}` },
        () => void refresh(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'room_members', filter: `room_id=eq.${room.id}` },
        () => void refresh(),
      )
      .subscribe()
    const timer = setInterval(() => void refresh(), POLL_MS)
    return () => {
      clearInterval(timer)
      void supabase.removeChannel(channel)
    }
  }, [refresh, room.id, room.status])

  const me = room.members.find((m) => m.isYou)

  // Send members into the exam as soon as the host starts.
  useEffect(() => {
    if (room.status === 'active' && room.mySessionId && !me?.finished && !redirectedRef.current) {
      redirectedRef.current = true
      router.push(`/practice/${room.mySessionId}`)
    }
  }, [me?.finished, room.mySessionId, room.status, router])

  const shareText = `Join my StudyHQ quiz room: ${subjectLabel(room.subject)}, ${room.questionCount} questions. Code: ${room.code}`
  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/arena/${room.code}` : ''

  async function copyCode() {
    await navigator.clipboard.writeText(room.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function share() {
    if (navigator.share) {
      await navigator.share({ title: 'StudyHQ quiz room', text: shareText, url: shareUrl }).catch(() => {})
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`, '_blank', 'noopener')
    }
  }

  async function act(path: 'start' | 'leave') {
    setBusy(true)
    try {
      await postJson(`/api/rooms/${room.code}/${path}`)
      if (path === 'leave') {
        router.replace('/arena')
        router.refresh()
      } else await refresh()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-page max-w-3xl space-y-6 py-8">
      <div>
        <p className="text-muted-foreground text-sm">
          {examBoardLabel(room.examBoard)} · {room.questionCount} questions · {Math.round(room.timeLimitSeconds / 60)}{' '}
          min
        </p>
        <h1 className="mt-1 text-2xl font-semibold sm:text-3xl">
          {subjectLabel(room.subject)}
          {room.topic && <span className="text-muted-foreground"> · {room.topic}</span>}
        </h1>
      </div>

      {room.status === 'waiting' && (
        <section className="bg-card rounded-2xl border p-6 text-center sm:p-8">
          <p className="text-muted-foreground text-sm font-medium">Room code</p>
          <p className="mt-2 font-mono text-5xl font-semibold tracking-[0.25em] sm:text-6xl">{room.code}</p>
          <div className="mt-5 flex justify-center gap-2">
            <Button variant="outline" onClick={copyCode}>
              {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy code'}
            </Button>
            <Button variant="outline" onClick={share}>
              <Share2 /> Invite friends
            </Button>
          </div>
          <div className="mt-8 border-t pt-6">
            {room.isHost ? (
              <>
                <Button size="lg" onClick={() => act('start')} disabled={busy}>
                  {busy
                    ? 'Starting…'
                    : `Start for ${room.members.length} ${room.members.length === 1 ? 'player' : 'players'}`}
                </Button>
                {room.members.length < 2 && (
                  <p className="text-muted-foreground mt-2 text-sm">
                    Waiting for friends to join. You can also start alone.
                  </p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground flex items-center justify-center gap-2 text-sm">
                <Hourglass className="size-4" /> Waiting for the host to start…
              </p>
            )}
          </div>
        </section>
      )}

      {room.status === 'active' && <ActiveBanner room={room} finished={Boolean(me?.finished)} />}

      <Panel
        title={
          <span className="flex items-center gap-2">
            <Users className="size-4" />
            {room.status === 'waiting' ? `Players (${room.members.length})` : 'Standings'}
          </span>
        }
      >
        <ol className="divide-y">
          {room.members.map((m) => (
            <li key={m.userId} className={cn('flex items-center gap-3 py-3', m.isYou && 'font-medium')}>
              <span className="text-muted-foreground w-6 text-center text-sm tabular-nums">
                {m.rank === 1 ? <Crown className="text-highlight mx-auto size-4" aria-label="1st" /> : (m.rank ?? '·')}
              </span>
              <span className="flex-1 truncate">
                {m.name}
                {m.isYou && <span className="text-muted-foreground ml-1 text-xs font-normal">(you)</span>}
                {m.isHost && (
                  <span className="bg-muted text-muted-foreground ml-2 rounded px-1.5 py-0.5 text-[11px] font-medium">
                    Host
                  </span>
                )}
              </span>
              {room.status !== 'waiting' &&
                (m.finished ? (
                  <span className="text-right text-sm tabular-nums">
                    <span className="font-semibold">{Math.round(m.score ?? 0)}%</span>
                    <span className="text-muted-foreground ml-2">{formatDuration(m.timeTakenSeconds)}</span>
                  </span>
                ) : (
                  <span className="text-muted-foreground text-sm">Answering…</span>
                ))}
            </li>
          ))}
        </ol>
      </Panel>

      <div className="flex flex-wrap gap-2">
        {room.status === 'waiting' && (
          <Button variant="ghost" onClick={() => act('leave')} disabled={busy}>
            <LogOut /> {room.isHost ? 'Close room' : 'Leave room'}
          </Button>
        )}
        {room.status !== 'waiting' && me?.finished && room.mySessionId && (
          <Button asChild variant="outline">
            <Link href={`/practice/${room.mySessionId}/results`}>Review my answers</Link>
          </Button>
        )}
        {room.status === 'completed' && (
          <Button asChild>
            <Link href="/arena">Back to Arena</Link>
          </Button>
        )}
      </div>
    </div>
  )
}

function ActiveBanner({ room, finished }: { room: RoomState; finished: boolean }) {
  const now = useServerClock(room.serverNow, null)
  const left = room.endsAt ? Math.max(0, Math.round((Date.parse(room.endsAt) - now) / 1000)) : 0

  return (
    <section className="bg-card flex items-center justify-between gap-4 rounded-xl border p-5">
      <div>
        <p className="font-medium">{finished ? 'You’re done! Waiting for others…' : 'The competition has started'}</p>
        <p className="text-muted-foreground text-sm">Results are final when everyone finishes or time runs out.</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="bg-muted rounded-full px-3 py-1 font-mono text-sm tabular-nums">{formatClock(left)}</span>
        {!finished && room.mySessionId && (
          <Button asChild>
            <Link href={`/practice/${room.mySessionId}`}>Go to exam</Link>
          </Button>
        )}
      </div>
    </section>
  )
}
