'use client'

import { useState } from 'react'
import { Sparkles, KeyRound, CheckCircle, Clock, PanelLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

interface HeaderProps {
  title: string
  wordCount: number
  charCount: number
  isSaving: boolean
  lastSaved: Date | null
  isAIPanelOpen: boolean
  isSidebarOpen: boolean
  onToggleAIPanel: () => void
  onToggleSidebar: () => void
  onOpenAPIKey: () => void
}

export function Header({
  title,
  wordCount,
  charCount,
  isSaving,
  lastSaved,
  isAIPanelOpen,
  isSidebarOpen,
  onToggleAIPanel,
  onToggleSidebar,
  onOpenAPIKey,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-3 py-2 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 h-12 shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onToggleSidebar}
          className="h-7 w-7 shrink-0 md:hidden"
          title={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          <PanelLeft className="h-4 w-4" />
        </Button>

        <h1 className="text-sm font-semibold truncate text-foreground">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Word count */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
          <span>{wordCount} words</span>
          <span className="text-border">·</span>
          <span>{charCount} chars</span>
        </div>

        {/* Save status */}
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <div className="flex items-center gap-1 text-xs text-muted-foreground cursor-default select-none">
              {isSaving ? (
                <>
                  <Clock className="h-3 w-3 animate-pulse" />
                  <span className="hidden sm:inline">Saving…</span>
                </>
              ) : lastSaved ? (
                <>
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span className="hidden sm:inline">Saved</span>
                </>
              ) : null}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            {lastSaved
              ? `Last saved at ${format(lastSaved, 'h:mm:ss a')}`
              : 'Not yet saved'}
          </TooltipContent>
        </Tooltip>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onOpenAPIKey}
                className="h-7 w-7 text-muted-foreground hover:text-foreground"
              >
                <KeyRound className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Gemini API Key</TooltipContent>
          </Tooltip>

          <ThemeToggle />

          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <Button
                variant={isAIPanelOpen ? 'secondary' : 'ghost'}
                size="sm"
                onClick={onToggleAIPanel}
                className={cn(
                  'h-7 gap-1.5 text-xs',
                  isAIPanelOpen && 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 hover:bg-yellow-200 dark:hover:bg-yellow-900/50'
                )}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">AI</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Toggle AI Panel</TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  )
}
