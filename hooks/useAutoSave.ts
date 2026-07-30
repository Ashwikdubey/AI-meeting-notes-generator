'use client'

import { useEffect, useRef, useState } from 'react'
import { debounce } from '@/lib/utils'

type SaveFn = (content: string) => void

export function useAutoSave(onSave: SaveFn, delay = 2000) {
  const [isSaving, setIsSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const debouncedRef = useRef<((content: string) => void) | null>(null)

  useEffect(() => {
    debouncedRef.current = debounce((content: string) => {
      setIsSaving(true)
      onSave(content)
      setTimeout(() => {
        setIsSaving(false)
        setLastSaved(new Date())
      }, 300)
    }, delay)
  }, [onSave, delay])

  const save = (content: string) => {
    debouncedRef.current?.(content)
  }

  return { save, isSaving, lastSaved }
}
