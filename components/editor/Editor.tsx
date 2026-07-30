'use client'

import { useEffect, useCallback, useRef, KeyboardEvent } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import UnderlineExtension from '@tiptap/extension-underline'
import HighlightExtension from '@tiptap/extension-highlight'
import LinkExtension from '@tiptap/extension-link'
import PlaceholderExtension from '@tiptap/extension-placeholder'
import CharacterCount from '@tiptap/extension-character-count'
import { TooltipProvider } from '@/components/ui/tooltip'
import { EditorToolbar } from './EditorToolbar'
import { BubbleMenuBar } from './BubbleMenuBar'
import { FloatingMenuBar } from './FloatingMenuBar'
import { useAutoSave } from '@/hooks/useAutoSave'
import { cn } from '@/lib/utils'

interface EditorProps {
  noteId: string
  title: string
  content: string
  onTitleChange: (title: string) => void
  onContentChange: (content: string) => void
  onSaveStatus?: (isSaving: boolean, lastSaved: Date | null) => void
}

export function Editor({
  noteId,
  title,
  content,
  onTitleChange,
  onContentChange,
  onSaveStatus,
}: EditorProps) {
  const titleRef = useRef<HTMLTextAreaElement>(null)

  const handleSave = useCallback(
    (html: string) => {
      onContentChange(html)
    },
    [onContentChange]
  )

  const { save, isSaving, lastSaved } = useAutoSave(handleSave, 2000)

  useEffect(() => {
    onSaveStatus?.(isSaving, lastSaved)
  }, [isSaving, lastSaved, onSaveStatus])

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        bulletList: { keepMarks: true },
        orderedList: { keepMarks: true },
      }),
      UnderlineExtension,
      HighlightExtension.configure({ multicolor: false }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
      PlaceholderExtension.configure({
        placeholder: ({ node }) => {
          if (node.type.name === 'heading') return 'Heading…'
          return 'Start writing your meeting notes…'
        },
        includeChildren: true,
      }),
      CharacterCount,
    ],
    content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      save(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'tiptap',
        spellcheck: 'true',
      },
    },
  })

  // Reset content when switching notes
  useEffect(() => {
    if (editor && editor.getHTML() !== content) {
      editor.commands.setContent(content, false)
    }
    // Auto-grow title textarea
    if (titleRef.current) {
      titleRef.current.style.height = 'auto'
      titleRef.current.style.height = `${titleRef.current.scrollHeight}px`
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteId])

  // Auto-grow title textarea on title change
  const handleTitleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const ta = e.target
    ta.style.height = 'auto'
    ta.style.height = `${ta.scrollHeight}px`
    onTitleChange(ta.value)
  }

  // Press Enter in title → move focus to editor
  const handleTitleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      editor?.commands.focus('start')
    }
  }

  if (!editor) return null

  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        <EditorToolbar editor={editor} />
        <div className="flex-1 overflow-y-auto">
          <div
            className={cn(
              'px-8 py-8 md:px-16 lg:px-24 xl:px-32',
              'max-w-4xl mx-auto w-full'
            )}
          >
            {/* Notion-style inline title */}
            <textarea
              ref={titleRef}
              value={title}
              onChange={handleTitleInput}
              onKeyDown={handleTitleKeyDown}
              placeholder="Untitled"
              rows={1}
              className={cn(
                'w-full resize-none overflow-hidden bg-transparent border-none outline-none',
                'text-4xl font-bold text-foreground placeholder:text-muted-foreground/40',
                'leading-tight mb-6 block',
                'focus:outline-none focus:ring-0'
              )}
              style={{ height: 'auto' }}
            />

            {/* TipTap content */}
            <div onClick={() => editor.commands.focus()}>
              <BubbleMenuBar editor={editor} />
              <FloatingMenuBar editor={editor} />
              <EditorContent editor={editor} />
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
