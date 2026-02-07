import {
  DateStrSchema,
  EmailSchema,
  HttpsSchema,
  Nullable,
  PaginateInputSchema,
  StringEnum,
  Uuid,
} from '@clickmax/models/base'
import {
  MessageContentsSchema,
  MessageModeSchema,
  MessagePlatformSchema,
  MessageServiceSchema,
  type Messages,
  MessagesSchema,
} from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'
import { CreateEmailMessageContentsSchema, CreateEmailMessageSchema } from './models/email.js'
import {
  CreateTelegramButtonMessageContentSchema,
  CreateTelegramMessageContentsSchema,
  CreateTelegramMessageSchema,
} from './models/telegram.js'
import {
  CreateWhatsappButtonMessageContentsSchema,
  CreateWhatsappMessageContentsSchema,
  CreateWhatsappMessageSchema,
} from './models/whatsapp.js'

const createMessages = [
  CreateWhatsappMessageSchema,
  CreateTelegramMessageSchema,
  CreateEmailMessageSchema,
]

export type CreateMessageWithButtonsSchema = Static<typeof CreateMessageWithButtonsSchema>
export const CreateMessageWithButtonsSchema = Type.Union([
  CreateWhatsappButtonMessageContentsSchema,
  CreateTelegramButtonMessageContentSchema,
])

export type CreateMessageSchema = Static<typeof CreateMessageSchema>
export const CreateMessageSchema = Type.Union(createMessages, {
  $id: 'CreateMessageSchema',
})

export type EditMessageSchema = Static<typeof EditMessageSchema>
export const EditMessageSchema = Type.Union(
  createMessages.map((s) =>
    Type.Partial(Type.Omit(s, ['contents', 'mode', 'platform', 'service'])),
  ),
  {
    $id: 'EditMessageSchema',
  },
)

export type UpsertMessageContentSchema = Static<typeof UpsertMessageContentSchema>
export const UpsertMessageContentSchema = Type.Union(
  [
    Type.Object({
      platform: Type.Literal('whatsapp'),
      contents: Type.Array(CreateWhatsappMessageContentsSchema),
    }),
    Type.Object({
      platform: Type.Literal('telegram'),
      contents: Type.Array(CreateTelegramMessageContentsSchema),
    }),
    Type.Object({
      platform: Type.Literal('email'),
      contents: Type.Array(CreateEmailMessageContentsSchema),
    }),
  ],
  {
    $id: 'UpsertMessageContentSchema',
  },
)

export type EditMessageWithContentsSchema = Static<typeof EditMessageWithContentsSchema>
export const EditMessageWithContentsSchema = Type.Composite(
  [
    Type.Object({ message: EditMessageSchema }),
    Type.Object({ contents: UpsertMessageContentSchema }),
  ],
  {
    $id: 'EditMessageWithContentsSchema',
  },
)

export type MessageWithContentsSchema = Static<typeof MessageWithContentsSchema>
export const MessageWithContentsSchema = Type.Composite(
  [
    MessagesSchema,
    Type.Object({
      contents: Type.Array(MessageContentsSchema),
    }),
  ],
  {
    $id: 'MessageWithContentsSchema',
  },
)

export type EmailMessageMetricsSchema = Static<typeof EmailMessageMetricsSchema>
export const EmailMessageMetricsSchema = Type.Object(
  {
    sentCount: Type.Number({ minimum: 0 }),
    openCount: Type.Number({ minimum: 0 }),
    clickCount: Type.Number({ minimum: 0 }),
    bounceCount: Type.Number({ minimum: 0 }),
    status: Type.String(),
  },
  {
    $id: 'EmailMessageMetricsSchema',
  },
)

export type MessageWithContentsAndMetricsSchema = Static<typeof MessageWithContentsAndMetricsSchema>
export const MessageWithContentsAndMetricsSchema = Type.Composite(
  [
    MessagesSchema,
    Type.Object({
      contents: Type.Array(MessageContentsSchema),
      metrics: Nullable(EmailMessageMetricsSchema),
    }),
  ],
  {
    $id: 'MessageWithContentsAndMetricsSchema',
  },
)

export type ExtraLeadIdsRecordSchema = Static<typeof ExtraLeadIdsRecordSchema>
export const ExtraLeadIdsRecordSchema = Type.Union(
  [Type.Array(Uuid), Type.Record(Uuid, Type.Object({ replyWebhook: Type.Optional(HttpsSchema) }))],
  {
    $id: 'ExtraLeadIdsRecordSchema',
  },
)

export type ListMessageSchema = Static<typeof ListMessageSchema>
export const ListMessageSchema = PaginateInputSchema({
  mode: Type.Optional(MessageModeSchema),
  name: Type.Optional(Type.String()),
  platform: Type.Optional(MessagePlatformSchema),
  service: Type.Optional(MessageServiceSchema),
  orderBy: StringEnum(Object.keys(MessagesSchema.properties) as (keyof Messages)[], {
    default: 'createdAt',
  }),
  orderByMode: StringEnum(['asc', 'desc'], { default: 'desc' }),
})

const TabsSchema = Type.Object({
  count: Type.Number({ minimum: 0 }),
  contacts: Type.Array(
    Type.Object({
      name: Nullable(Type.String()),
      email: Nullable(EmailSchema),
      sentAt: Nullable(DateStrSchema),
      openedAt: Nullable(DateStrSchema),
      clickedAt: Nullable(DateStrSchema),
    }),
  ),
})

export type GetMessageEngagementResponse = Static<typeof GetMessageEngagementResponse>
export const GetMessageEngagementResponse = Type.Object(
  {
    total: Type.Number({ minimum: 0 }),
    tabs: Type.Object({
      recipients: TabsSchema,
      opened: TabsSchema,
      notOpened: TabsSchema,
      clicked: TabsSchema,
      notClicked: TabsSchema,
      failures: TabsSchema,
    }),
  },
  {
    $id: 'GetMessageEngagementResponse',
  },
)
