import type {
  AssistantMessageContent,
  LettaUsageStatistics,
} from '@letta-ai/letta-client/api/index.js'

export type MemoryBlock = {
  label: string
  value: string
  limit?: number
  description?: string
  metadata?: Record<string, unknown>
}

export type CreateAgentParams = {
  name: string
  model?: string
  embedding?: string
  memoryBlocks: MemoryBlock[]
  contextWindowLimit?: number
  system?: string
}

export type metadataLetta = {
  organizationId?: string
  userId?: string
  [key: string]: unknown
}

export type startChat = {
  question: string
  memoryBlockIds: string[]
  dataSourcesIds: string[]
  chatId: string
}

export type CreateSource = {
  name: string
  description: string
  embedding: string
}

export interface ExtractedMessage {
  stats: LettaUsageStatistics
  message: {
    id: string
    date: Date
    messageType: 'assistant_message'
    source?: string
    reasoning?: string
    content: AssistantMessageContent
  }
}

export interface ChatParams {
  visibility?: string
  organizationId: string
  userId: string
  question: string
  chatId: string
  isNewChat: boolean
}
