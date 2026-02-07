import { event } from '@clickmax/base-events'
import {
  EmailSchema,
  Nullable,
  NumericString,
  StringEnum,
  TelephoneSchema,
  Uuid,
} from '@clickmax/models/base'
import { ClickMaxTemplatesSchema } from '@clickmax/models/hermes'
import { Type } from '@sinclair/typebox'

/**
 * Evento telegram chat started
 */
export const HermesTelegramChatStartV1 = event('hermes.telegram.chat.start.v1', {
  chatTid: NumericString,
  telegramBotId: Uuid,
  // Id do lead caso o usuário entrou com um bot via link gerado:
  // https://t.me/<bot name>?start=<lead uuid>
  // Ou ID do lead recém criado
  leadId: Uuid,
})

/**
 * Evento whatsapp chat started
 */
export const HermesWhatsappChatStartV1 = event('hermes.whatsapp.chat.start.v1', {
  telephone: TelephoneSchema,
  instanceAllocationId: Uuid,
  leadId: Uuid,
})

/**
 * Evento de quando um usuário registra uma instancia privada de whatsapp
 */
export const HermesWhatsappRegisterInstanceV1 = event('hermes.whatsapp.register.instance.v1', {
  ownerId: Uuid,
})

/**
 * Evento de quando um usuário cancela uma instancia privada de whatsapp
 */
export const HermesWhatsappUnregisterInstanceV1 = event('hermes.whatsapp.unregister.instance.v1', {
  ownerId: Uuid,
})

/**
 * Evento disparado quando uma instancia whatsapp é conectada
 */
export const HermesWhatsappInstanceConnectedV1 = event('hermes.whatsapp.instance.connected.v1', {
  ownerId: Uuid,
  allocationId: Uuid,
  phoneNumber: TelephoneSchema,
})

/**
 * Evento disparado quando uma instancia whatsapp é desconectada
 */
export const HermesWhatsappInstanceDisconnectedV1 = event(
  'hermes.whatsapp.instance.disconnected.v1',
  {
    ownerId: Uuid,
    allocationId: Uuid,
    phoneNumber: TelephoneSchema,
  },
)

/**
 * Evento disparado quando um e-mail é entregue
 */
export const HermesEmailDeliveredV1 = event('hermes.email.delivered.v1', {
  messageId: Uuid,
  messageInstanceId: Uuid,
  ownerId: Nullable(Uuid),
  leadId: Uuid,
})

/**
 * Evento disparado quando um e-mail é aberto
 */
export const HermesEmailOpenedV1 = event('hermes.email.opened.v1', {
  messageId: Uuid,
  messageInstanceId: Uuid,
  ownerId: Nullable(Uuid),
  leadId: Uuid,
})

/**
 * Evento disparado quando um e-mail é falho
 */
export const HermesEmailFailedV1 = event('hermes.email.failed.v1', {
  messageId: Uuid,
  messageInstanceId: Uuid,
  ownerId: Nullable(Uuid),
  leadId: Uuid,
  reason: Type.Union([Type.Literal('SpamComplaint'), Type.Literal('Bounce')]),
})

/**
 * Evento disparado para enviar um e-mail usando templates internos
 */
export const HermesSendTemplateEmailV1 = event('hermes.send.template.email.v1', {
  template: ClickMaxTemplatesSchema,
  to: EmailSchema,
  from: Type.Optional(EmailSchema),
  cc: Type.Optional(EmailSchema),
  bcc: Type.Optional(EmailSchema),
  replyTo: Type.Optional(EmailSchema),
  messageStream: Type.Optional(StringEnum(['outbound', 'broadcast'])),
  attachments: Type.Optional(
    Type.Array(
      Type.Object({
        name: Type.String(),
        contentId: Type.Optional(Type.String()),
        content: Type.String(),
        contentType: Type.String(),
        contentLength: Type.Optional(Type.Number({ minimum: 0 })),
      }),
    ),
  ),
})
