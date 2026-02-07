import { NanoIdSchema } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'
import { StringEnum, Uuid } from '../util/external.js'
import { createStepSchema } from './base.js'

export type SendMessageTargetsSchema = Static<typeof SendMessageTargetsSchema>
export const SendMessageTargetsSchema = Type.Partial(
  Type.Object({
    timeoutId: Uuid,
    collectId: Uuid,
    /** Id da mensagem responsável no **hermes** */
    messageId: Type.Optional(Uuid),
  }),
  { $id: 'SendMessageTargets' },
)

export type SendMessageButtonSchema = Static<typeof SendMessageButtonSchema>
export const SendMessageButtonSchema = Type.Object(
  {
    id: NanoIdSchema,
    label: Type.String(),
    browserUrl: Type.Optional(Type.String()),
  },
  { $id: 'SendMessageButton' },
)

export type SendTelegramMessageStepSchema = Static<typeof SendTelegramMessageStepSchema>
export const SendTelegramMessageStepSchema = createStepSchema(
  'send_message',
  {
    input: Type.Object({
      type: Type.Literal('telegram'),
      telegramBotId: Uuid,

      /** `TelegramBot` used to send the message */
      message: Type.Object({
        type: StringEnum(['text', 'image', 'video', 'audio', 'file']),
        content: Type.String(),
        fileExtension: Type.Optional(Type.String()),
      }),

      /** Se devemos fazer o tracking da entrega dessa mensagem */
      // trackDelivery: Type.Optional(Type.Boolean()),

      /** Se estamos esperando um resposta ou nao do usuário */
      callback: Type.Optional(Type.Boolean()),

      /** Targets que o frontend ou backend pode usar */
      target: Type.Optional(Type.Ref(SendMessageTargetsSchema)),
    }),
  },
  { $id: 'SendTelegramMessageStep' },
)

export type SendWhatsAppMessageStepSchema = Static<typeof SendWhatsAppMessageStepSchema>
export const SendWhatsAppMessageStepSchema = createStepSchema(
  'send_message',
  {
    input: Type.Object({
      type: Type.Literal('whatsapp'),
      whatsappInstanceAllocationId: Type.Optional(Uuid),

      message: Type.Object({
        type: StringEnum(['text', 'image', 'video', 'audio', 'file', 'button']),
        content: Type.String(),
        fileExtension: Type.Optional(Type.String()),
        buttons: Type.Optional(Type.Array(Type.Ref(SendMessageButtonSchema))),
      }),

      /** Se devemos fazer o tracking da entrega dessa mensagem */
      // trackDelivery: Type.Optional(Type.Boolean()),

      /** Se estamos esperando um resposta ou nao do usuário */
      callback: Type.Optional(Type.Boolean()),

      /** Targets que o frontend pode usar */
      target: Type.Optional(Type.Ref(SendMessageTargetsSchema)),
    }),

    /**
     * Buttons may have more than 1 target
     *
     * @use `'default'` for no button interaction
     */
    target: Type.Union([Uuid, Type.Record(NanoIdSchema, Uuid)]),
  },
  { $id: 'SendWhatsAppMessageStep' },
)

export type SendEmailMessageStepSchema = Static<typeof SendEmailMessageStepSchema>
export const SendEmailMessageStepSchema = createStepSchema(
  'send_message',
  {
    input: Type.Object({
      type: Type.Literal('email'),
      emailSenderSignatureId: Uuid,

      message: Type.Object({
        type: StringEnum(['html', 'text']),
        subject: Type.String(),
        content: Type.String(),
      }),

      /** Se devemos fazer o tracking da entrega deste e-mail */
      // trackDelivery: Type.Optional(Type.Boolean()),

      /** Se devemos fazer o tracking da abertura deste e-mail */
      // trackOpen: Type.Optional(Type.Boolean()),

      /** Se devemos fazer o tracking do clique neste e-mail */
      // trackClick: Type.Optional(Type.Boolean()),

      /** Targets que o frontend pode usar */
      target: Type.Optional(Type.Ref(SendMessageTargetsSchema)),
    }),
  },
  {
    $id: 'SendEmailMessageStep',
  },
)

const MessageTypes = [
  SendTelegramMessageStepSchema,
  SendWhatsAppMessageStepSchema,
  SendEmailMessageStepSchema,
]

export type SendMessageStepSchema = Static<typeof SendMessageStepSchema>
export const SendMessageStepSchema = Type.Union(
  MessageTypes.map((msg) => Type.Ref(msg)),
  { $id: 'SendMessageStep' },
)
