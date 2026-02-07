import { DateSchema, StringEnum, Uuid } from '@clickmax/models/base'
import { EmailStreamTypeSchema, MessageServiceSchema } from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'

export type CreateEmailMessageContentsSchema = Static<typeof CreateEmailMessageContentsSchema>
export const CreateEmailMessageContentsSchema = Type.Object(
  {
    content: Type.String(),
    format: StringEnum(['html', 'text', 'attachment']),
    fileName: Type.Optional(Type.String()),
  },
  {
    $id: 'CreateEmailMessageContentsSchema',
  },
)

export type CreateEmailMessageSchema = Static<typeof CreateEmailMessageSchema>
export const CreateEmailMessageSchema = Type.Object(
  {
    name: Type.Optional(Type.String()),
    platform: Type.Literal('email'),
    mode: StringEnum(['individual']),
    service: MessageServiceSchema,
    scheduledAt: Type.Optional(DateSchema),
    leadIds: Type.Optional(Type.Array(Uuid)),
    listIds: Type.Optional(Type.Array(Uuid)),
    emailStreamType: EmailStreamTypeSchema,
    // signature opcional para mensagens em "draft",
    // ao enviar o campo é obrigatório
    emailSenderSignatureId: Type.Optional(Uuid),
    emailSubject: Type.String(),
    contents: Type.Array(CreateEmailMessageContentsSchema, { minItems: 1 }),
  },
  {
    $id: 'CreateEmailMessageSchema',
  },
)

export type CreateEmailTemplateMessageSchema = Static<typeof CreateEmailTemplateMessageSchema>
export const CreateEmailTemplateMessageSchema = Type.Object(
  {
    platform: Type.Literal('email'),
    mode: StringEnum(['system']),
    service: MessageServiceSchema,
    leadId: Uuid,
    emailSubject: Type.String(),
  },
  {
    $id: 'CreateEmailTemplateMessageSchema',
  },
)
