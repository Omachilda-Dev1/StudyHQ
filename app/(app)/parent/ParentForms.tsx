'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { FormError } from '@/components/auth/AuthCard'
import { postJson } from '@/lib/fetcher'
import { createClient } from '@/lib/supabase/client'

export function LinkChildForm() {
  const router = useRouter()
  const [code, setCode] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)
    try {
      const res = await postJson<{ name: string }>('/api/parent/link', { code })
      toast.success(`${res.name} is now linked`)
      setCode('')
      router.refresh()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <FormError message={error} />
      <div className="flex max-w-md gap-2">
        <label htmlFor="parent-code" className="sr-only">
          Parent code
        </label>
        <Input
          id="parent-code"
          value={code}
          onChange={(e) =>
            setCode(
              e.target.value
                .toUpperCase()
                .replace(/[^A-Z0-9]/g, '')
                .slice(0, 8),
            )
          }
          placeholder="ABCD2345"
          autoComplete="off"
          spellCheck={false}
          className="h-11 font-mono tracking-[0.2em]"
        />
        <Button type="submit" className="h-11" disabled={pending || code.length !== 8}>
          {pending ? 'Linking…' : 'Link student'}
        </Button>
      </div>
    </form>
  )
}

/** Removes a parent↔student link. Either side may do this (RLS allows delete for both). */
export function UnlinkButton({
  childId,
  parentId,
  name,
  label = 'Remove',
}: {
  childId?: string
  parentId?: string
  name: string
  label?: string
}) {
  const router = useRouter()
  async function unlink() {
    const supabase = createClient()
    const { data } = await supabase.auth.getUser()
    const me = data.user?.id
    if (!me) return
    const { error } = await supabase
      .from('parent_links')
      .delete()
      .eq('parent_id', parentId ?? me)
      .eq('child_id', childId ?? me)
    if (error) toast.error('Could not remove the link. Please try again.')
    else {
      toast.success('Link removed')
      router.refresh()
    }
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm">
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove access?</AlertDialogTitle>
          <AlertDialogDescription>
            {childId
              ? `You’ll stop seeing ${name}’s progress. You can link again later with their parent code.`
              : `${name} will no longer be able to see your progress.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => void unlink()}>Remove</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
