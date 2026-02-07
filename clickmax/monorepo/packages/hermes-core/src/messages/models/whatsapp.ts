import { DateSchema, HttpsSchema, NanoIdSchema, StringEnum, Uuid } from '@clickmax/models/base'
import {
  type MessageFormat,
  MessageFormatSchema,
  MessageServiceSchema,
} from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'

const MessageFormatFilelessSchema = Type.Unsafe<
  Exclude<MessageFormat, ['file', 'button', 'html', 'emailTemplate', 'attachment']>
>(
  Type.Exclude(
    MessageFormatSchema,
    StringEnum(['file', 'button', 'html', 'emailTemplate', 'attachment']),
  ),
)

export type CreateWhatsappButtonMessageContentsSchema = Static<
  typeof CreateWhatsappButtonMessageContentsSchema
>
export const CreateWhatsappButtonMessageContentsSchema = Type.Object({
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
})

export type CreateWhatsappFileMessageContentSchema = Static<
  typeof CreateWhatsappFileMessageContentSchema
>
export const CreateWhatsappFileMessageContentSchema = Type.Object(
  {
    order: Type.Number(),
    content: Type.String(),
    format: Type.Literal('file'),
    fileExtension: Type.String(),
    fileName: Type.String(),
    delayTyping: Type.Optional(Type.Number()),
    delayMessage: Type.Optional(Type.Number()),
  },
  {
    $id: 'CreateWhatsappFileMessageContentSchema',
  },
)

export type CreateWhatsappBaseMessageContentsSchema = Static<
  typeof CreateWhatsappBaseMessageContentsSchema
>
export const CreateWhatsappBaseMessageContentsSchema = Type.Object(
  {
    order: Type.Number(),
    content: Type.String(),
    format: MessageFormatFilelessSchema,
    delayTyping: Type.Optional(Type.Number()),
    delayMessage: Type.Optional(Type.Number()),
  },
  {
    $id: 'CreateWhatsappBaseMessageContentsSchema',
  },
)

export type CreateWhatsappMessageContentsSchema = Static<typeof CreateWhatsappMessageContentsSchema>
export const CreateWhatsappMessageContentsSchema = Type.Union(
  [
    CreateWhatsappBaseMessageContentsSchema,
    CreateWhatsappFileMessageContentSchema,
    CreateWhatsappButtonMessageContentsSchema,
  ],
  {
    $id: 'CreateWhatsappMessageContentsSchema',
  },
)

export type CreateWhatsappMessageSchema = Static<typeof CreateWhatsappMessageSchema>
export const CreateWhatsappMessageSchema = Type.Object(
  {
    name: Type.Optional(Type.String()),
    platform: Type.Literal('whatsapp'),
    mode: StringEnum(['individual']),
    service: MessageServiceSchema,
    scheduledAt: Type.Optional(DateSchema),
    leadIds: Type.Optional(Type.Array(Uuid)),
    listIds: Type.Optional(Type.Array(Uuid)),
    whatsappInstanceAllocationId: Type.Optional(Uuid),
    contents: Type.Array(CreateWhatsappMessageContentsSchema, { minItems: 1 }),
  },
  {
    $id: 'CreateWhatsappMessageSchema',
  },
)
