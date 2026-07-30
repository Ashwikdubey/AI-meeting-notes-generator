import type { Note } from '@/types'

const NOTES_KEY = 'meeting-notes-v1'
const API_KEY_KEY = 'meeting-notes-gemini-key'

function isClient(): boolean {
  return typeof window !== 'undefined'
}

export function getNotes(): Note[] {
  if (!isClient()) return []
  try {
    const raw = localStorage.getItem(NOTES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveNote(note: Note): void {
  if (!isClient()) return
  const notes = getNotes()
  const index = notes.findIndex((n) => n.id === note.id)
  if (index >= 0) {
    notes[index] = note
  } else {
    notes.unshift(note)
  }
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
}

export function deleteNote(id: string): void {
  if (!isClient()) return
  const notes = getNotes().filter((n) => n.id !== id)
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
}

export function getNote(id: string): Note | undefined {
  return getNotes().find((n) => n.id === id)
}

export function getApiKey(): string {
  if (!isClient()) return ''
  return localStorage.getItem(API_KEY_KEY) ?? ''
}

export function setApiKey(key: string): void {
  if (!isClient()) return
  localStorage.setItem(API_KEY_KEY, key)
}
