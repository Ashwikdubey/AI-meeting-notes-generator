'use client'

import { type Editor } from '@tiptap/react'
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Code,
  Highlighter,
  Link,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code2,
  Minus,
  Undo,
  Redo,
  RemoveFormatting,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { useCallback } from 'react'

interface EditorToolbarProps {
  editor: Editor
}

interface ToolbarButtonProps {
  icon: React.ElementType
  label: string
  action: () => void
  isActive?: boolean
  disabled?: boolean
  shortcut?: string
}

function ToolbarButton({ icon: Icon, label, action, isActive, disabled, shortcut }: ToolbarButtonProps) {
  return (
    <Tooltip delayDuration={400}>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={action}
          disabled={disabled}
          type="button"
          className={cn(
            'h-7 w-7 rounded',
            isActive && 'bg-accent text-accent-foreground'
          )}
        >
          <Icon className="h-3.5 w-3.5" />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <span>
          {label}
          {shortcut && <span className="ml-1.5 opacity-60 text-[10px]">{shortcut}</span>}
        </span>
      </TooltipContent>
    </Tooltip>
  )
}

export function EditorToolbar({ editor }: EditorToolbarProps) {
  const setLink = useCallback(() => {
    const previousUrl = editor.getAttributes('link').href as string
    const url = window.prompt('Enter URL', previousUrl)
    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }, [editor])

  return (
    <div className="flex items-center gap-0.5 px-3 py-1.5 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-wrap">
      {/* History */}
      <ToolbarButton
        icon={Undo}
        label="Undo"
        action={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        shortcut="⌘Z"
      />
      <ToolbarButton
        icon={Redo}
        label="Redo"
        action={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        shortcut="⌘⇧Z"
      />

      <Separator orientation="vertical" className="mx-1 h-5" />

      {/* Headings */}
      <ToolbarButton
        icon={Heading1}
        label="Heading 1"
        action={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        isActive={editor.isActive('heading', { level: 1 })}
        shortcut="⌘⌥1"
      />
      <ToolbarButton
        icon={Heading2}
        label="Heading 2"
        action={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive('heading', { level: 2 })}
        shortcut="⌘⌥2"
      />
      <ToolbarButton
        icon={Heading3}
        label="Heading 3"
        action={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        isActive={editor.isActive('heading', { level: 3 })}
        shortcut="⌘⌥3"
      />

      <Separator orientation="vertical" className="mx-1 h-5" />

      {/* Inline marks */}
      <ToolbarButton
        icon={Bold}
        label="Bold"
        action={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive('bold')}
        shortcut="⌘B"
      />
      <ToolbarButton
        icon={Italic}
        label="Italic"
        action={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive('italic')}
        shortcut="⌘I"
      />
      <ToolbarButton
        icon={Underline}
        label="Underline"
        action={() => editor.chain().focus().toggleUnderline().run()}
        isActive={editor.isActive('underline')}
        shortcut="⌘U"
      />
      <ToolbarButton
        icon={Strikethrough}
        label="Strikethrough"
        action={() => editor.chain().focus().toggleStrike().run()}
        isActive={editor.isActive('strike')}
      />
      <ToolbarButton
        icon={Code}
        label="Inline Code"
        action={() => editor.chain().focus().toggleCode().run()}
        isActive={editor.isActive('code')}
        shortcut="⌘E"
      />
      <ToolbarButton
        icon={Highlighter}
        label="Highlight"
        action={() => editor.chain().focus().toggleHighlight().run()}
        isActive={editor.isActive('highlight')}
      />
      <ToolbarButton
        icon={Link}
        label="Link"
        action={setLink}
        isActive={editor.isActive('link')}
        shortcut="⌘K"
      />

      <Separator orientation="vertical" className="mx-1 h-5" />

      {/* Blocks */}
      <ToolbarButton
        icon={List}
        label="Bullet List"
        action={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive('bulletList')}
        shortcut="⌘⇧8"
      />
      <ToolbarButton
        icon={ListOrdered}
        label="Ordered List"
        action={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive('orderedList')}
        shortcut="⌘⇧7"
      />
      <ToolbarButton
        icon={Quote}
        label="Blockquote"
        action={() => editor.chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive('blockquote')}
        shortcut="⌘⇧B"
      />
      <ToolbarButton
        icon={Code2}
        label="Code Block"
        action={() => editor.chain().focus().toggleCodeBlock().run()}
        isActive={editor.isActive('codeBlock')}
      />

      <Separator orientation="vertical" className="mx-1 h-5" />

      {/* Utility */}
      <ToolbarButton
        icon={Minus}
        label="Horizontal Rule"
        action={() => editor.chain().focus().setHorizontalRule().run()}
      />
      <ToolbarButton
        icon={RemoveFormatting}
        label="Clear Formatting"
        action={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
      />
    </div>
  )
}
