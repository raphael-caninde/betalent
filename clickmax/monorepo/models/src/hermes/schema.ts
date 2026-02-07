import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
// In this way to help @clickmax/flows-elements to target web environments
import {
  assertSchema,
  DateSchema,
  EmailSchema,
  MakeEnum,
  NanoIdSchema,
  Nullable,
  NumericString,
  TelephoneSchema,
  Uuid,
} from '../base/schema.js'
import {
  type ButtonLink,
  EmailFailedStatus,
  type EmailSenderSignatures,
  type EmailStream,
  EmailStreamType,
  type MessageContents,
  MessageFormat,
  MessageInstanceStatus,
  type MessageInstances,
  MessageMode,
  MessagePlatform,
  MessageService,
  type Messages,
  type TelegramBot,
  type WhatsAppInstanceAllocations,
  type WhatsAppInstances,
} from './types.js'

declare global {
  export namespace KyselyTypes {
    export type WhatsAppInstanceCredentials = Static<typeof WhatsAppInstanceCredentialsSchema>
  }
}

export type WhatsAppInstanceCredentialsSchema = Static<typeof WhatsAppInstanceCredentialsSchema>
export const WhatsAppInstanceCredentialsSchema = Type.Object({
  zApiToken: Type.String({ minLength: 24, maxLength: 32 }),
  zApiSecurityToken: Type.String({ minLength: 24, maxLength: 64 }),
})

export const MessagePlatformKeys = Object.keys(MessagePlatform).sort() as MessagePlatform[]

export const MessagePlatformSchema = MakeEnum(MessagePlatform)

export const MessageModeSchema = MakeEnum(MessageMode)

export const EmailStreamTypeSchema = MakeEnum(EmailStreamType)

export const MessageFormatSchema = MakeEnum(MessageFormat)

export const MessageServiceSchema = MakeEnum(MessageService)

export const MessageInstanceStatusSchema = MakeEnum(MessageInstanceStatus)

export const EmailFailedStatusSchema = MakeEnum(EmailFailedStatus)

assertSchema<typeof MessagesSchema, Selectable<Messages>>(true)
export const MessagesSchema = Type.Object({
  id: Uuid,
  name: Nullable(Type.String()),
  platform: MessagePlatformSchema,
  mode: MessageModeSchema,
  service: MessageServiceSchema,
  scheduledAt: Nullable(DateSchema),
  scheduledJobId: Nullable(Uuid),
  lastSentAt: Nullable(DateSchema),
  leadIds: Type.Array(Uuid),
  listIds: Type.Array(Uuid),
  ownerId: Uuid,
  whatsappInstanceAllocationId: Nullable(Uuid),
  telegramBotId: Nullable(Uuid),
  emailStreamType: Nullable(EmailStreamTypeSchema),
  emailSubject: Nullable(Type.String({ maxLength: 255 })),
  emailSenderSignatureId: Nullable(Uuid),
  createdAt: DateSchema,
})

assertSchema<typeof MessageInstancesSchema, Selectable<MessageInstances>>(true)
export const MessageInstancesSchema = Type.Object({
  id: Uuid,
  status: MessageInstanceStatusSchema,
  emailFailedStatus: Nullable(EmailFailedStatusSchema),
  error: Nullable(Type.String()),
  replyWebhook: Nullable(Type.String()),
  webhookReplied: Type.Boolean(),
  messageId: Uuid,
  leadId: Uuid,
  jobId: Uuid,
  extraVariables: Nullable(Type.Unknown()),
  lastContentSentId: Nullable(Type.String({ maxLength: 64 })),
  channel: Nullable(Type.String({ maxLength: 255 })),
  queuedAt: Nullable(DateSchema),
  sentAt: Nullable(DateSchema),
  deliveredAt: Nullable(DateSchema),
  clickedAt: Nullable(DateSchema),
  visualizedAt: Nullable(DateSchema),
  failedAt: Nullable(DateSchema),
})

assertSchema<typeof MessageContentsSchema, Selectable<MessageContents>>(true)
export const MessageContentsSchema = Type.Object({
  id: Uuid,
  order: Type.Number({ minimum: 0 }),
  content: Type.String(),
  format: MessageFormatSchema,
  fileName: Nullable(Type.String()),
  fileExtension: Nullable(Type.String()),
  delayTyping: Nullable(Type.Number()),
  delayMessage: Nullable(Type.Number()),
  messageId: Uuid,
})

assertSchema<typeof ButtonLinkSchema, Selectable<ButtonLink>>(true)
export const ButtonLinkSchema = Type.Object({
  id: NanoIdSchema,
  label: Type.String(),
  browserUrl: Nullable(Type.String()),
  contentId: Uuid,
  firstClickAt: Nullable(DateSchema),
})

assertSchema<typeof TelegramBotSchema, Selectable<TelegramBot>>(true)
export const TelegramBotSchema = Type.Object({
  id: Uuid,
  telegramTid: NumericString,
  username: Type.String({ maxLength: 255 }),
  token: Type.String({ maxLength: 46, minLength: 44 }),
  ownerId: Uuid,
  createdAt: DateSchema,
})

assertSchema<typeof EmailStreamSchema, Selectable<EmailStream>>(true)
export const EmailStreamSchema = Type.Object({
  id: Uuid,
  serverId: Type.Number(),
  serverToken: Type.String({ maxLength: 36 }),
  name: Type.String({ maxLength: 255 }),
  postmarkId: Type.String({ maxLength: 36 }),
  description: Nullable(Type.String({ maxLength: 255 })),
  streamType: EmailStreamTypeSchema,
  ownerId: Uuid,
})

assertSchema<typeof EmailSenderSignaturesSchema, Selectable<EmailSenderSignatures>>(true)
export const EmailSenderSignaturesSchema = Type.Object({
  id: Uuid,
  postmarkId: Type.Number(),
  domain: Type.String({ maxLength: 255 }),
  name: Type.String({ maxLength: 255 }),
  emailAddress: EmailSchema,
  replyToEmailAddress: Nullable(EmailSchema),
  confirmed: Type.Boolean(),
  ownerId: Uuid,
})

assertSchema<typeof WhatsAppInstanceAllocationsSchema, Selectable<WhatsAppInstanceAllocations>>(
  true,
)
export const WhatsAppInstanceAllocationsSchema = Type.Object({
  id: Uuid,
  phoneNumber: TelephoneSchema,
  disconnectOnIdle: Type.Boolean(),
  maxCalls: Nullable(Type.Number()),
  defaultGroupParticipantPhoneNumber: Nullable(TelephoneSchema),
  ownerId: Uuid,
  instanceId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  finalizedAt: Nullable(DateSchema),
})

assertSchema<typeof WhatsAppInstancesSchema, Selectable<WhatsAppInstances>>(true)
export const WhatsAppInstancesSchema = Type.Object({
  id: Uuid,
  instanceZid: Type.String(),
  credentials: WhatsAppInstanceCredentialsSchema,
  lastTokenAt: Nullable(DateSchema),
  lastTokenFor: Nullable(Uuid),
  ownerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  finalizedAt: Nullable(DateSchema),
})
