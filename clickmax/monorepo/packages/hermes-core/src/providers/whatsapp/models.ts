import { MakeEnum, TelephoneSchema, Uuid } from '@clickmax/models/base'
import { WhatsAppInstanceCredentialsSchema, WhatsAppInstancesSchema } from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'

export type RegisterWhatsAppInstanceSchema = Static<typeof RegisterWhatsAppInstanceSchema>
export const RegisterWhatsAppInstanceSchema = Type.Object(
  {
    instanceZid: Type.String({ maxLength: 36 }),
    credentials: WhatsAppInstanceCredentialsSchema,
    ownerId: Uuid,
  },
  {
    $id: 'RegisterWhatsAppInstanceSchema',
  },
)

export type SafeWhatsAppInstancesSchema = Static<typeof SafeWhatsAppInstancesSchema>
export const SafeWhatsAppInstancesSchema = Type.Omit(WhatsAppInstancesSchema, ['credentials'])

export type ZApiMessageStatusWebhookBodySchema = Static<typeof ZApiMessageStatusWebhookBodySchema>
export const ZApiMessageStatusWebhookBodySchema = Type.Object({
  instanceId: Type.String(),
  ids: Type.Array(Type.String()),
  status: Type.Union([
    Type.Literal('SENT'),
    Type.Literal('RECEIVED'),
    Type.Literal('READ'),
    Type.Literal('READ-SELF'),
    Type.Literal('PLAYED'),
  ]),
  momment: Type.Number(),
})

export type ZApiMessageReceivedWebhookBodySchema = Static<
  typeof ZApiMessageReceivedWebhookBodySchema
>
export const ZApiMessageReceivedWebhookBodySchema = Type.Object({
  instanceId: Type.String(),
  messageId: Type.String(),

  // Tipo da mensagem
  isEdit: Type.Optional(Type.Boolean()),
  isGroup: Type.Optional(Type.Boolean()),
  isNewsletter: Type.Optional(Type.Boolean()),

  // !! phone em grupos não é o numero !!
  phone: Type.String(),

  // video, audio, image são outros objetos
  text: Type.Optional(Type.Object({ message: Type.String() })),

  // resposta da interação de botoes
  buttonReply: Type.Optional(
    Type.Object({
      buttonId: Type.String(),
      message: Type.String(),
      referenceMessageId: Type.String(),
    }),
  ),
})

export type ZApiConnectedWebhookBodySchema = Static<typeof ZApiConnectedWebhookBodySchema>
export const ZApiConnectedWebhookBodySchema = Type.Object({
  instanceId: Type.String(),
  phone: TelephoneSchema,
})

export type ZApiQrCodeSchema = Static<typeof ZApiQrCodeSchema>
export const ZApiQrCodeSchema = MakeEnum({
  bytes: 'bytes',
  base64: 'base64',
  phone: 'phone',
})
