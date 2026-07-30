'use client'

import { useState, useCallback, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { Note } from '@/types'
import { getNotes, saveNote, deleteNote } from '@/lib/storage'
import { getWordCount, getCharCount } from '@/lib/utils'

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const stored = getNotes()
    setNotes(stored)
    if (stored.length > 0) {
      setActiveNoteId(stored[0].id)
    }
    setIsLoaded(true)
  }, [])

  const activeNote = notes.find((n) => n.id === activeNoteId) ?? null

  const createNote = useCallback(() => {
    const now = new Date().toISOString()
    const note: Note = {
      id: uuidv4(),
      title: 'Untitled',
      content: '',
      createdAt: now,
      updatedAt: now,
      wordCount: 0,
      charCount: 0,
    }
    saveNote(note)
    setNotes((prev) => [note, ...prev])
    setActiveNoteId(note.id)
    return note
  }, [])

  const updateNote = useCallback(
    (id: string, updates: Partial<Pick<Note, 'title' | 'content'>>) => {
      setNotes((prev) =>
        prev.map((n) => {
          if (n.id !== id) return n
          const updated: Note = {
            ...n,
            ...updates,
            updatedAt: new Date().toISOString(),
            wordCount: updates.content !== undefined ? getWordCount(updates.content) : n.wordCount,
            charCount:
              updates.content !== undefined ? getCharCount(updates.content) : n.charCount,
          }
          saveNote(updated)
          return updated
        })
      )
    },
    []
  )

  const removeNote = useCallback(
    (id: string) => {
      deleteNote(id)
      setNotes((prev) => {
        const remaining = prev.filter((n) => n.id !== id)
        if (activeNoteId === id) {
          setActiveNoteId(remaining[0]?.id ?? null)
        }
        return remaining
      })
    },
    [activeNoteId]
  )

  const selectNote = useCallback((id: string) => {
    setActiveNoteId(id)
  }, [])

  return {
    notes,
    activeNote,
    activeNoteId,
    isLoaded,
    createNote,
    updateNote,
    removeNote,
    selectNote,
  }
}
