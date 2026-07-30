'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { Plus, FileText, Loader2 } from 'lucide-react'
import type { Note } from '@/types'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { SearchBar } from './SearchBar'
import { NoteItem } from './NoteItem'
import { useSearch } from '@/hooks/useSearch'
import { cn } from '@/lib/utils'

interface SidebarProps {
  notes: Note[]
  activeNoteId: string | null
  isLoaded: boolean
  onSelectNote: (id: string) => void
  onCreateNote: () => void
  onDeleteNote: (id: string) => void
  onRenameNote: (id: string, title: string) => void
  className?: string
}

export function Sidebar({
  notes,
  activeNoteId,
  isLoaded,
  onSelectNote,
  onCreateNote,
  onDeleteNote,
  onRenameNote,
  className,
}: SidebarProps) {
  const { query, setQuery, filtered } = useSearch(notes)

  return (
    <div
      className={cn(
        'flex flex-col h-full bg-sidebar border-r border-sidebar-border',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 pt-4 pb-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold text-sidebar-foreground">Meeting Notes</span>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onCreateNote}
          className="h-7 w-7 text-muted-foreground hover:text-foreground"
          title="New note"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Search */}
      <div className="px-2 pb-2">
        <SearchBar value={query} onChange={setQuery} />
      </div>

      <Separator className="bg-sidebar-border" />

      {/* Notes list */}
      <ScrollArea className="flex-1">
        <div className="px-2 py-2">
          {!isLoaded ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState query={query} onCreateNote={onCreateNote} />
          ) : (
            <AnimatePresence mode="popLayout">
              {filtered.map((note) => (
                <NoteItem
                  key={note.id}
                  note={note}
                  isActive={note.id === activeNoteId}
                  onSelect={() => onSelectNote(note.id)}
                  onDelete={() => onDeleteNote(note.id)}
                  onRename={(title) => onRenameNote(note.id, title)}
                />
              ))}
            </AnimatePresence>
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-sidebar-border">
        <p className="text-xs text-muted-foreground">
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </p>
      </div>
    </div>
  )
}

function EmptyState({ query, onCreateNote }: { query: string; onCreateNote: () => void }) {
  if (query) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-8 px-3"
      >
        <p className="text-sm text-muted-foreground">No notes matching</p>
        <p className="text-sm font-medium text-foreground mt-1 truncate">"{query}"</p>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center py-8 px-3"
    >
      <FileText className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
      <p className="text-sm text-muted-foreground mb-3">No notes yet</p>
      <Button size="sm" onClick={onCreateNote} className="text-xs">
        <Plus className="h-3.5 w-3.5 mr-1" />
        Create your first note
      </Button>
    </motion.div>
  )
}
