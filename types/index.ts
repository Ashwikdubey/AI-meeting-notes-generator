export interface Note {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
  wordCount: number
  charCount: number
}

export type AIActionType = 'improve' | 'summarize' | 'action-items'

export interface AIAction {
  type: AIActionType
  label: string
  description: string
}

export interface AIResult {
  type: AIActionType
  content: string
  timestamp: string
}

export type Theme = 'light' | 'dark' | 'system'
