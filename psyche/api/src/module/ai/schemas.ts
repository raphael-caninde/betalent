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

export const agentResponseSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
  createdAt: Type.String(),
})

export const createAgentSchema = Type.Object({
  name: Type.String(),
  memoryBlocks: Type.Array(
    Type.Object({
      label: Type.String(),
      value: Type.String(),
      limit: Type.Optional(Type.Number()),
    }),
  ),
})

export const insertAgentContextSchema = Type.Object(
  {
    file: Type.String({ format: 'binary' }),
    name: Type.String(),
    description: Type.String(),
    sourceId: Type.String(),
    visibility: Type.Union([Type.Literal('public'), Type.Literal('private')]),
  },
  { required: ['file'] },
)

export const insertAgentContextResponseSchema = Type.Object({
  dataSource: Type.Object({
    id: Type.String(),
    name: Type.String(),
    description: Type.String(),
    lettaDataSourceId: Type.String(),
    visibility: Type.Union([Type.Literal('public'), Type.Literal('private')]),
    createdAt: Type.String(),
    updatedAt: Type.String(),
    organizationId: Type.String(),
  }),
  files: Type.Array(
    Type.Object({
      id: Type.String(),
      sourceId: Type.String(),
      fileName: Type.String(),
      filePath: Type.String(),
      fileType: Type.String(),
      fileSize: Type.Number(),
      fileCreationDate: Type.String(),
      fileLastModifiedDate: Type.String(),
      createdAt: Type.String(),
      updatedAt: Type.String(),
    }),
  ),
})

const Base = Type.Object({
  url: Type.String({ format: 'uri' }),
})

const WithSourceId = Type.Intersect([
  Base,
  Type.Object({
    sourceId: Type.String(),
  }),
  Type.Partial(
    Type.Object({
      name: Type.String(),
      description: Type.String(),
      visibility: Type.Union([Type.Literal('public'), Type.Literal('private')]),
    }),
  ),
])

const WithoutSourceId = Type.Intersect([
  Base,
  Type.Object({
    sourceId: Type.Optional(Type.String()),
    name: Type.String(),
    description: Type.String(),
    visibility: Type.Union([Type.Literal('public'), Type.Literal('private')]),
  }),
])

export const insertAgentContextByUrlSchema = Type.Union([WithSourceId, WithoutSourceId])
