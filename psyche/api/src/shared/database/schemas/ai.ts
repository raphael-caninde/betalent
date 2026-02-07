import { type Static, Type } from '@sinclair/typebox'
import { type Chats, type Configs, type Messages, MessagesRole } from '../types.js'
import { DateSchema, MakeEnum, Nullable, Uuid, assertSchema } from '../utils.js'

export type MessagesRoleSchema = Static<typeof MessagesRoleSchema>
export const MessagesRoleSchema = MakeEnum(MessagesRole)

assertSchema<ChatsSchema, Chats>()
export type ChatsSchema = Static<typeof ChatsSchema>
export const ChatsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  userId: Uuid,
  organizationId: Nullable(Uuid),

  name: Type.String({ minLength: 3, examples: ['Yellowstone'] }),
  subtitle: Type.String({
    minLength: 3,
    examples: ['Resumo da conversa sobre Yellowstone'],
  }),
})

assertSchema<MessagesSchema, Messages>()
export type MessagesSchema = Static<typeof MessagesSchema>
export const MessagesSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  chatId: Uuid,
  userId: Uuid,

  role: MessagesRoleSchema,
  content: Type.String(),
  message: Nullable(Type.String()),
  order: Type.Number(),
  promptTokens: Nullable(Type.Number()),
  completionTokens: Nullable(Type.Number()),
  totalTokens: Nullable(Type.Number()),
  sources: Type.Array(Type.String()),
  messageLettaId: Nullable(Uuid),
})

assertSchema<ConfigsSchema, Configs>()
export type ConfigsSchema = Static<typeof ConfigsSchema>
export const ConfigsSchema = Type.Object({
  id: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),

  userId: Uuid,

  aiName: Type.String(),
})
