'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  PenLine,
  FileText,
  CheckSquare,
  X,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  KeyRound,
  RotateCcw,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import type { AIActionType, AIResult } from '@/types'
import { useAI } from '@/hooks/useAI'
import { getApiKey } from '@/lib/storage'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface AIAction {
  type: AIActionType
  label: string
  description: string
  icon: React.ElementType
  color: string
}

const AI_ACTIONS: AIAction[] = [
  {
    type: 'improve',
    label: 'Improve Writing',
    description: 'Refine clarity and professional tone',
    icon: PenLine,
    color: 'text-blue-500',
  },
  {
    type: 'summarize',
    label: 'Summarize',
    description: 'Generate an executive summary',
    icon: FileText,
    color: 'text-purple-500',
  },
  {
    type: 'action-items',
    label: 'Action Items',
    description: 'Extract tasks and follow-ups',
    icon: CheckSquare,
    color: 'text-green-500',
  },
]

interface AIPanelProps {
  content: string
  onOpenAPIKey: () => void
  isOpen: boolean
  onClose: () => void
}

export function AIPanel({ content, onOpenAPIKey, isOpen, onClose }: AIPanelProps) {
  const { result, isLoading, error, runAction, clearResult, clearError } = useAI()
  const [copied, setCopied] = useState(false)

  const handleAction = (type: AIActionType) => {
    const key = getApiKey()
    if (!key) {
      onOpenAPIKey()
      return
    }
    runAction(type, content)
  }

  const handleCopy = async () => {
    if (!result) return
    await navigator.clipboard.writeText(result.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const activeAction = AI_ACTIONS.find((a) => a.type === result?.type)

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="flex flex-col h-full w-80 border-l border-border bg-background"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-semibold">AI Assistant</span>
            </div>
            <Button variant="ghost" size="icon-sm" onClick={onClose} className="h-7 w-7">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-3">
              {/* Action Buttons */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </p>
                {AI_ACTIONS.map((action) => {
                  const Icon = action.icon
                  return (
                    <button
                      key={action.type}
                      onClick={() => handleAction(action.type)}
                      disabled={isLoading}
                      className={cn(
                        'w-full flex items-start gap-3 p-3 rounded-lg border border-border text-left',
                        'hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
                        isLoading && result?.type === action.type && 'bg-accent'
                      )}
                    >
                      {isLoading && result === null && action.type === 'improve' ? null : null}
                      <div className={cn('mt-0.5 shrink-0', action.color)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{action.label}</p>
                        <p className="text-xs text-muted-foreground">{action.description}</p>
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* API Key hint */}
              {!getApiKey() && (
                <button
                  onClick={onOpenAPIKey}
                  className="w-full flex items-center gap-2 p-2.5 rounded-lg bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 text-left hover:bg-yellow-100 dark:hover:bg-yellow-950/50 transition-colors"
                >
                  <KeyRound className="h-3.5 w-3.5 text-yellow-600 dark:text-yellow-400 shrink-0" />
                  <p className="text-xs text-yellow-700 dark:text-yellow-300">
                    Set your Gemini API key to use AI features
                  </p>
                </button>
              )}

              <Separator />

              {/* Loading */}
              <AnimatePresence mode="wait">
                {isLoading && (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-3 py-6"
                  >
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Processing with Gemini…</p>
                  </motion.div>
                )}

                {/* Error */}
                {error && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-2"
                  >
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                      <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                      <p className="text-xs text-destructive">{error}</p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={clearError} className="w-full text-xs">
                      <RotateCcw className="h-3 w-3 mr-1.5" />
                      Dismiss
                    </Button>
                  </motion.div>
                )}

                {/* Result */}
                {result && !isLoading && (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {activeAction && (
                          <Badge variant="secondary" className="text-[10px] gap-1">
                            <activeAction.icon className={cn('h-3 w-3', activeAction.color)} />
                            {activeAction.label}
                          </Badge>
                        )}
                        <span className="text-[10px] text-muted-foreground">
                          {formatDate(result.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={handleCopy}
                          className="h-6 w-6"
                          title="Copy to clipboard"
                        >
                          {copied ? (
                            <Check className="h-3 w-3 text-green-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={clearResult}
                          className="h-6 w-6"
                          title="Clear result"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-muted/50 border border-border">
                      <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                        {result.content}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </ScrollArea>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
