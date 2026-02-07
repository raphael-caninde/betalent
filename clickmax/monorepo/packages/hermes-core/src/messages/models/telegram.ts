import { DateSchema, HttpsSchema, NanoIdSchema, StringEnum, Uuid } from '@clickmax/models/base'
import { MessageFormatSchema, MessageServiceSchema } from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'

export type CreateTelegramButtonMessageContentSchema = Static<
  typeof CreateTelegramButtonMessageContentSchema
>
export const CreateTelegramButtonMessageContentSchema = Type.Object(
  {
    order: Type.Number(),
    content: Type.String(),
    format: Type.Literal('button'),
    buttons: Type.Array(
      Type.Object({
        id: Type.Optional(NanoIdSchema),
        label: Type.String(),
        browserUrl: Type.Optional(HttpsSchema),
      }),
      { minItems: 1 },
    ),
    delayMessage: Type.Optional(Type.Number()),
  },
  {
    $id: 'CreateTelegramButtonContentsSchema',
  },
)

export type CreateTelegramMessageContentsSchema = Static<typeof CreateTelegramMessageContentsSchema>
export const CreateTelegramMessageContentsSchema = Type.Union([
  Type.Object(
    {
      order: Type.Number(),
      content: Type.String(),
      format: StringEnum(['text', 'audio', 'image', 'video', 'file', 'gif']),
      fileExtension: Type.Optional(Type.String()),
      delayMessage: Type.Optional(Type.Number()),
    },
    {
      $id: 'CreateTelegramTextContentsSchema',
    },
  ),
])

export type UpdateTelegramMessageContentsSchema = Static<typeof UpdateTelegramMessageContentsSchema>
export const UpdateTelegramMessageContentsSchema = Type.Object(
  {
    order: Type.Optional(Type.Number()),
    content: Type.Optional(Type.String()),
    browserUrl: Type.Optional(Type.String()),
    format: Type.Optional(MessageFormatSchema),
    fileExtension: Type.Optional(Type.String()),
    delayMessage: Type.Optional(Type.Number()),
  },
  {
    $id: 'UpdateTelegramMessageContentsSchema',
  },
)

export type CreateTelegramMessageSchema = Static<typeof CreateTelegramMessageSchema>
export const CreateTelegramMessageSchema = Type.Object(
  {
    name: Type.Optional(Type.String()),
    platform: Type.Literal('telegram'),
    mode: StringEnum(['individual']),
    service: MessageServiceSchema,
    scheduledAt: Type.Optional(DateSchema),
    leadIds: Type.Optional(Type.Array(Uuid)),
    listIds: Type.Optional(Type.Array(Uuid)),
    telegramBotId: Type.Optional(Uuid),
    contents: Type.Array(CreateTelegramMessageContentsSchema, { minItems: 1 }),
  },
  {
    $id: 'CreateTelegramMessageSchema',
  },
)
