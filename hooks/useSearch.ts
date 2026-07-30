'use client'

import { useState, useMemo } from 'react'
import type { Note } from '@/types'
import { extractPlainText } from '@/lib/utils'

export function useSearch(notes: Note[]) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!query.trim()) return notes
    const q = query.toLowerCase().trim()
    return notes.filter((note) => {
      const title = note.title.toLowerCase()
      const content = extractPlainText(note.content).toLowerCase()
      return title.includes(q) || content.includes(q)
    })
  }, [notes, query])

  return { query, setQuery, filtered }
}
