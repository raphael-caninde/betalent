import { Uuid } from '@clickmax/models/base'
import { TelegramBotSchema } from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'

export type TelegramMessageWebhookParamsSchema = Static<typeof TelegramMessageWebhookParamsSchema>
export const TelegramMessageWebhookParamsSchema = Type.Object({
  botId: Uuid,
})

export type TelegramWebhookCallBackQuerySchema = Static<typeof TelegramWebhookCallBackQuerySchema>
export const TelegramWebhookCallBackQuerySchema = Type.Object({
  // url passada para os botoes
  data: Type.String(),
  from: Type.Object({
    id: Type.Number(),
  }),
})

export type TelegramWebhookMessageSchema = Static<typeof TelegramWebhookMessageSchema>
export const TelegramWebhookMessageSchema = Type.Object({
  message_id: Type.Number(),
  chat: Type.Object({
    id: Type.Number(),
  }),
  text: Type.Optional(Type.String()),
})

export type TelegramWebhookMessageKeysSchema = keyof TelegramMessageWebhookPayloadSchema

export type TelegramMessageWebhookPayloadSchema = Static<typeof TelegramMessageWebhookPayloadSchema>
export const TelegramMessageWebhookPayloadSchema = Type.Object({
  message: Type.Optional(TelegramWebhookMessageSchema),
  callback_query: Type.Optional(TelegramWebhookCallBackQuerySchema),
})

export type RegisterTelegramBotSchema = Static<typeof RegisterTelegramBotSchema>
export const RegisterTelegramBotSchema = Type.Object(
  {
    apiToken: Type.String({ minLength: 32, maxLength: 64 }),
  },
  {
    $id: 'RegisterTelegramBotSchema',
  },
)

export type SafeTelegramBotSchema = Static<typeof SafeTelegramBotSchema>
export const SafeTelegramBotSchema = Type.Omit(TelegramBotSchema, ['token'], {
  $id: 'SafeTelegramBotSchema',
})
