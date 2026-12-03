'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * A ticking clock aligned to the server's time, so countdowns are correct even
 * when the device clock is wrong. Calls `onExpire` once the deadline passes.
 */
export function useServerClock(serverNow: string, deadlineIso: string | null, onExpire?: () => void) {
  const [offset] = useState(() => Date.parse(serverNow) - Date.now())
  const [now, setNow] = useState(() => Date.now() + offset)
  const onExpireRef = useRef(onExpire)

  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  useEffect(() => {
    const deadline = deadlineIso ? Date.parse(deadlineIso) : null
    const timer = setInterval(() => {
      const current = Date.now() + offset
      setNow(current)
      if (deadline !== null && current >= deadline) onExpireRef.current?.()
    }, 1000)
    return () => clearInterval(timer)
  }, [offset, deadlineIso])

  return now
}
