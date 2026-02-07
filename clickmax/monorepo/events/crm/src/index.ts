import { event } from '@clickmax/base-events'
import { DateSchema, EmailSchema, StringEnum, TelephoneSchema, Uuid } from '@clickmax/models/base'
import { AddressSchema } from '@clickmax/models/crm'
import { type Static, Type } from '@sinclair/typebox'

/**
 * Evento disparado para aplicar uma tag a um visitor
 */
export const CrmTagApplyV1 = event('crm.tag.apply.v1', {
  tagId: Uuid,
  visitorId: Type.String(),
})

/**
 * Evento disparado para criar um lead
 */
export const CrmLeadCreateV1 = event('crm.lead.create.v1', {
  visitorId: Type.Optional(Type.String()),
  projectId: Type.Optional(Uuid),
  ownerId: Uuid,
  pageId: Type.Optional(Uuid),
  offerId: Type.Optional(Uuid),
  fullName: Type.Optional(Type.String()),
  email: EmailSchema,
  telephone: Type.Optional(TelephoneSchema),
  tagNames: Type.Optional(Type.Array(Type.String())),
  utmSource: Type.Optional(Type.String()),
  utmMedium: Type.Optional(Type.String()),
  utmCampaign: Type.Optional(Type.String()),
  utmTerm: Type.Optional(Type.String()),
  utmContent: Type.Optional(Type.String()),
  address: Type.Optional(AddressSchema),
})

/**
 * @deprecated
 * Evento disparado para atualizar um lead
 */
export const CrmLeadUpdateV1 = event('crm.lead.update.v1', {
  visitorId: Type.Optional(Type.String()),
  projectId: Type.Optional(Uuid),
  ownerId: Uuid,
  pageId: Type.Optional(Uuid),
  fullName: Type.Optional(Type.String()),
  email: EmailSchema,
  telephone: Type.Optional(TelephoneSchema),
  tagNames: Type.Optional(Type.Array(Type.String())),
  utmSource: Type.Optional(Type.String()),
  utmMedium: Type.Optional(Type.String()),
  utmCampaign: Type.Optional(Type.String()),
  utmTerm: Type.Optional(Type.String()),
  utmContent: Type.Optional(Type.String()),
})

/**
 * Evento disparado como resposta para um `CrmLeadCreateV1` caso o lead não existia na base de dados.
 */
export const CrmLeadCreatedV1 = event('crm.lead.created.v1', {
  leadId: Uuid,
  ownerId: Uuid,
  projectId: Type.Optional(Uuid),
  pageId: Type.Optional(Uuid),
  funnelId: Type.Optional(Uuid),
})

/**
 * Evento disparado quando tags sao aplicadas em leads
 */
export const CrmTagLeadApplyV1 = event('crm.tag.lead.apply.v1', {
  tagId: Type.Union([Type.Array(Uuid), Uuid]),
  leadId: Type.Union([Type.Array(Uuid), Uuid]),
})

/**
 * Evento disparado quando tags sao removidas de leads
 */
export const CrmTagLeadRemoveV1 = event('crm.tag.lead.remove.v1', {
  tagId: Type.Union([Type.Array(Uuid), Uuid]),
  leadId: Type.Union([Type.Array(Uuid), Uuid]),
})

/**
 * Evento disparado quando um ou mais leads são removidos
 */
export const CrmLeadDeletedV1 = event('crm.lead.deleted.v1', {
  leadIds: Type.Array(Uuid),
  ownerId: Uuid,
})

export type BirthdayReminderKind = Static<typeof BirthdayReminderKind>
export const BirthdayReminderKind = StringEnum([
  'same_day',
  'day_before',
  'week_before',
  'month_before',
])

/**
 * Evento disparado para lembrar o aniversário de um lead
 * Pode ser acionado em diferentes momentos: 30 dias antes, 7 dias antes, 1 dia antes ou no dia do aniversário
 */
export const CrmLeadBirthdayReminderV1 = event('crm.lead.birthday.reminder.v1', {
  kind: BirthdayReminderKind,
  leadId: Uuid,
})

/**
 * Evento disparado para indicar uma nova submissão, ou seja, ao criar um lead por evento
 */
export const CrmLeadSubmissionCreatedV1 = event('crm.lead.submission.created.v1', {
  leadId: Uuid,
  ownerId: Uuid,
  projectId: Type.Optional(Uuid),
  pageId: Type.Optional(Uuid),
})

/**
 * Evento disparado ao requisitar uma criação ou atualização de lead
 */
export const CrmLeadUpsertV2 = event('crm.lead.upsert.v2', {
  visitorId: Type.Optional(Type.String()),
  projectId: Type.Optional(Uuid),
  ownerId: Uuid,
  pageId: Type.Optional(Uuid),
  offerId: Type.Optional(Uuid),
  fullName: Type.Optional(Type.String()),
  email: EmailSchema,
  telephone: Type.Optional(TelephoneSchema),
  tagNames: Type.Optional(Type.Array(Type.String())),
  utmSource: Type.Optional(Type.String()),
  utmMedium: Type.Optional(Type.String()),
  utmCampaign: Type.Optional(Type.String()),
  utmTerm: Type.Optional(Type.String()),
  utmContent: Type.Optional(Type.String()),
})

/**
 * Evento disparado como resposta para um `CrmLeadCreateV1`,
 * é emitido toda vez que venha uma nova captura, indiferente se o lead já existia
 * ou não na base de dados ou uma nova submissão de um lead existente.
 */
export const CrmLeadCapturedV1 = event('crm.lead.captured.v1', {
  leadId: Uuid,
  ownerId: Uuid,
  projectId: Type.Optional(Uuid),
  pageId: Type.Optional(Uuid),
  funnelId: Type.Optional(Uuid),
})

export const CrmLeadManualUpdatedV1 = event('crm.lead.manual.updated.v1', {
  leadId: Uuid,
  ownerId: Uuid,
  name: Type.Optional(Type.String()),
  email: Type.Optional(EmailSchema),
  telephone: Type.Optional(TelephoneSchema),
  address: Type.Optional(AddressSchema),
  city: Type.Optional(Type.String()),
  state: Type.Optional(Type.String()),
  profession: Type.Optional(Type.String()),
  language: Type.Optional(Type.String()),
  genderIdentity: Type.Optional(Type.String()),
  document: Type.Optional(Type.String()),
  birthday: Type.Optional(DateSchema),
})

// TODO: Usar i18n
export const EVENT_NAME_TRANSLATIONS: Record<string, string> = {
  'crm.tag.lead.apply.v1': 'Tag aplicada',
  'crm.lead.create.v1': 'Lead criado',
  'crm.lead.update.v1': 'Lead atualizado',
  'crm.lead.manual.updated.v1': 'Lead atualizado manualmente',
  'crm.lead.created.v1': 'Lead criado (confirmação)',
  'crm.tag.lead.remove.v1': 'Tag removida',
  'crm.lead.deleted.v1': 'Lead removido',
  'crm.lead.birthday.reminder.v1': 'Lembrete de aniversário',
  'crm.lead.submission.created.v1': 'Submissão criada',
  'crm.lead.upsert.v2': 'Lead atualizado/criado',
  'crm.lead.captured.v1': 'Lead capturado',
  'checkout.page.access.v1': 'Acesso à página de checkout',
  'hermes.email.delivered.v1': 'Email entregue',
  'hermes.email.failed.v1': 'Email falhou',
  'hermes.email.opened.v1': 'Email aberto',
  'hermes.telegram.chat.start.v1': 'Chat do Telegram iniciado',
  'hermes.whatsapp.chat.start.v1': 'Chat do WhatsApp iniciado',
  'hermes.whatsapp.register.instance.v1': 'Instância do WhatsApp registrada',
  'hermes.whatsapp.unregister.instance.v1': 'Instância do WhatsApp cancelada',
  'hermes.whatsapp.instance.connected.v1': 'WhatsApp conectado',
  'hermes.whatsapp.instance.disconnected.v1': 'WhatsApp desconectado',
}
