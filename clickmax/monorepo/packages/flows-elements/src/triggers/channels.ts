import { HermesTelegramChatStartV1, HermesWhatsappChatStartV1 } from '@clickmax/hermes-events'
import { type Static, Type } from '@sinclair/typebox'
import { createTriggerEvent } from './base-event.js'

// export type TriggerChannelTelegramMatchersSchema = Static<
//   typeof TriggerChannelTelegramMatchersSchema
// >
// export const TriggerChannelTelegramMatchersSchema = Type.Object(
//   {
//     messageEquals: Type.Optional(Type.String()),
//     messageIncludes: Type.Optional(Type.String()),
//     messageStartsWith: Type.Optional(Type.String()),
//     messageDoesNotInclude: Type.Optional(Type.String())
//   },
//   {
//     $id: 'TriggerChannelTelegramMatchers'
//   }
// )

// export type TriggerChannelTelegramSchema = Static<typeof TriggerChannelTelegramSchema>
// export const TriggerChannelTelegramSchema = createTriggerSchema(
//   'telegram',
//   {
//     account: Type.String(),
//     token: Type.Optional(Type.String()),
//     resumeLink: Type.Optional(Type.String()),
//     matcher: Type.Optional(TriggerChannelTelegramMatchersSchema)
//   },
//   {
//     $id: 'TriggerChannelTelegram'
//   }
// )

// export type TriggerChannelInstagramSchema = Static<typeof TriggerChannelInstagramSchema>
// export const TriggerChannelInstagramSchema = createTriggerSchema(
//   'instagram',
//   {},
//   {
//     $id: 'TriggerChannelInstagram'
//   }
// )

export type TriggerChannelWhatsappSchema = Static<typeof TriggerChannelWhatsappSchema>
export const TriggerChannelWhatsappSchema = createTriggerEvent(
  'whatsapp',
  HermesWhatsappChatStartV1,
  ['instanceAllocationId'],
  { $id: 'TriggerChannelWhatsapp' },
)

export type TriggerChannelTelegramSchema = Static<typeof TriggerChannelTelegramSchema>
export const TriggerChannelTelegramSchema = createTriggerEvent(
  'telegram',
  HermesTelegramChatStartV1,
  ['telegramBotId'],
  { $id: 'TriggerChannelTelegram' },
)

export const TriggerChannels = [TriggerChannelTelegramSchema, TriggerChannelWhatsappSchema]

export type TriggerStepChannelSchema = Static<typeof TriggerStepChannelSchema>
export const TriggerStepChannelSchema = Type.Union(
  TriggerChannels.map((t) => Type.Ref(t)),
  { $id: 'TriggerStepChannel' },
)

// createStepSchema(
//   'trigger',
//   { input: Type.Ref(TriggerChannelSchema) },
//   { $id: 'TriggerStepChannel' }
// )
