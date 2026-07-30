'use client'

import { useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Sidebar } from '@/components/sidebar/Sidebar'
import { Header } from '@/components/layout/Header'
import { AIPanel } from '@/components/ai/AIPanel'
import { APIKeyModal } from '@/components/ai/APIKeyModal'
import { useNotes } from '@/hooks/useNotes'
import { FileText, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

const Editor = dynamic(
  () => import('@/components/editor/Editor').then((m) => ({ default: m.Editor })),
  { ssr: false, loading: () => <EditorSkeleton /> }
)

function EditorSkeleton() {
  return (
    <div className="flex-1 p-8 md:px-16 lg:px-24 xl:px-32 max-w-4xl mx-auto w-full">
      <div className="space-y-3 animate-pulse">
        <div className="h-10 bg-muted rounded w-3/4" />
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-5/6" />
        <div className="h-4 bg-muted rounded w-4/5" />
      </div>
    </div>
  )
}

function EmptyEditorState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
      <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
        <FileText className="h-8 w-8 text-muted-foreground/60" />
      </div>
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">No note selected</h2>
        <p className="text-sm text-muted-foreground">
          Create a new note or select one from the sidebar
        </p>
      </div>
      <Button onClick={onCreate}>
        <Plus className="h-4 w-4 mr-2" />
        New Note
      </Button>
    </div>
  )
}

export function AppLayout() {
  const { notes, activeNote, activeNoteId, isLoaded, createNote, updateNote, removeNote, selectNote } =
    useNotes()

  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false)
  const [isAPIKeyModalOpen, setIsAPIKeyModalOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [saveStatus, setSaveStatus] = useState<{ isSaving: boolean; lastSaved: Date | null }>({
    isSaving: false,
    lastSaved: null,
  })

  const handleContentChange = useCallback(
    (content: string) => {
      if (activeNoteId) {
        updateNote(activeNoteId, { content })
      }
    },
    [activeNoteId, updateNote]
  )

  const handleTitleChange = useCallback(
    (title: string) => {
      if (activeNoteId) {
        updateNote(activeNoteId, { title })
      }
    },
    [activeNoteId, updateNote]
  )

  const handleRenameNote = useCallback(
    (id: string, title: string) => {
      updateNote(id, { title })
    },
    [updateNote]
  )

  const handleSaveStatus = useCallback((isSaving: boolean, lastSaved: Date | null) => {
    setSaveStatus({ isSaving, lastSaved })
  }, [])

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        {/* Sidebar — always visible on md+, toggle on mobile */}
        <AnimatePresence initial={false}>
          {(isSidebarOpen) && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 260, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="shrink-0 overflow-hidden h-full"
            >
              <Sidebar
                notes={notes}
                activeNoteId={activeNoteId}
                isLoaded={isLoaded}
                onSelectNote={(id) => {
                  selectNote(id)
                  // Close sidebar on mobile after selection
                  if (window.innerWidth < 768) setIsSidebarOpen(false)
                }}
                onCreateNote={() => {
                  createNote()
                  if (window.innerWidth < 768) setIsSidebarOpen(false)
                }}
                onDeleteNote={removeNote}
                onRenameNote={handleRenameNote}
                className="w-[260px]"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main content */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header
            title={activeNote?.title ?? 'Meeting Notes'}
            wordCount={activeNote?.wordCount ?? 0}
            charCount={activeNote?.charCount ?? 0}
            isSaving={saveStatus.isSaving}
            lastSaved={saveStatus.lastSaved}
            isAIPanelOpen={isAIPanelOpen}
            isSidebarOpen={isSidebarOpen}
            onToggleAIPanel={() => setIsAIPanelOpen((v) => !v)}
            onToggleSidebar={() => setIsSidebarOpen((v) => !v)}
            onOpenAPIKey={() => setIsAPIKeyModalOpen(true)}
          />

          <div className="flex flex-1 overflow-hidden">
            {/* Editor area */}
            <div className="flex flex-col flex-1 overflow-hidden">
              {activeNote ? (
                <Editor
                  key={activeNote.id}
                  noteId={activeNote.id}
                  title={activeNote.title}
                  content={activeNote.content}
                  onTitleChange={handleTitleChange}
                  onContentChange={handleContentChange}
                  onSaveStatus={handleSaveStatus}
                />
              ) : (
                <EmptyEditorState onCreate={createNote} />
              )}
            </div>

            {/* AI Panel */}
            <AIPanel
              content={activeNote?.content ?? ''}
              onOpenAPIKey={() => setIsAPIKeyModalOpen(true)}
              isOpen={isAIPanelOpen}
              onClose={() => setIsAIPanelOpen(false)}
            />
          </div>
        </div>

        {/* Modals */}
        <APIKeyModal
          open={isAPIKeyModalOpen}
          onOpenChange={setIsAPIKeyModalOpen}
        />

        {/* Mobile sidebar overlay */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-10 md:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </TooltipProvider>
  )
}
