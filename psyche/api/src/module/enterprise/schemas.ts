import { ChatsSchema, MessagesSchema } from '@shared/database/schemas/ai.js'
import { Nullable } from '@shared/database/utils.js'
import { Type } from '@sinclair/typebox'

export const sendMessageSchema = Type.Object({
  chatId: Type.Optional(ChatsSchema.properties.id),
  message: MessagesSchema.properties.content,
})

export const sendMessageResponseSchema = Type.Object({
  type: Type.String(),
  data: Type.Object({
    questionId: MessagesSchema.properties.id,
    answer: Type.Object({
      id: MessagesSchema.properties.id,
      message: MessagesSchema.properties.content,
      createdAt: Type.String(),
    }),
    chatId: ChatsSchema.properties.id,
  }),
})

export const allChatsResponseSchema = Type.Array(
  Type.Object({
    id: ChatsSchema.properties.id,
    name: ChatsSchema.properties.name,
    createdAt: ChatsSchema.properties.createdAt,
    subtitle: ChatsSchema.properties.subtitle,
  }),
)

export const chatMessagesSchema = Type.Array(
  Type.Object({
    id: MessagesSchema.properties.id,
    chatId: MessagesSchema.properties.chatId,
    userId: MessagesSchema.properties.userId,
    role: MessagesSchema.properties.role,
    message: Nullable(MessagesSchema.properties.content),
    order: MessagesSchema.properties.order,
    createdAt: MessagesSchema.properties.createdAt,
  }),
)

export const insertAiContextSchema = Type.Object({
  content: Type.Array(Type.String()),
  context: Type.String(),
})
