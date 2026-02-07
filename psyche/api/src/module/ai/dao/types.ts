import type { MessagesRole } from '@shared/database/types.js'

export interface ChatCreateInput {
  id: string
  userId: string
  organizationId: string
  name: string
  subtitle: string
}

export interface MessageCreateInput {
  messageLettaId?: string
  chatId: string
  userId: string
  role: MessagesRole
  content: string
  promptTokens?: number
  completionTokens?: number
  totalTokens?: number
  sources?: unknown
}
