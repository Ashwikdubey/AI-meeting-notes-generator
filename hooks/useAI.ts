'use client'

import { useState, useCallback } from 'react'
import type { AIResult, AIActionType } from '@/types'
import { improveWriting, summarize, generateActionItems } from '@/lib/gemini'
import { getApiKey } from '@/lib/storage'

interface UseAIReturn {
  result: AIResult | null
  isLoading: boolean
  error: string | null
  runAction: (type: AIActionType, content: string) => Promise<void>
  clearResult: () => void
  clearError: () => void
}

export function useAI(): UseAIReturn {
  const [result, setResult] = useState<AIResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const runAction = useCallback(async (type: AIActionType, content: string) => {
    setIsLoading(true)
    setError(null)
    setResult(null)

    const apiKey = getApiKey()

    try {
      let text = ''
      switch (type) {
        case 'improve':
          text = await improveWriting(content, apiKey)
          break
        case 'summarize':
          text = await summarize(content, apiKey)
          break
        case 'action-items':
          text = await generateActionItems(content, apiKey)
          break
      }
      setResult({
        type,
        content: text,
        timestamp: new Date().toISOString(),
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const clearResult = useCallback(() => setResult(null), [])
  const clearError = useCallback(() => setError(null), [])

  return { result, isLoading, error, runAction, clearResult, clearError }
}
