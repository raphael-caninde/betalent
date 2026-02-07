export type HermesEventName = 'hermes.telegram.chat.start.v1' | 'hermes.whatsapp.chat.start.v1'

export type CrmEventName =
  | 'crm.tag.lead.apply.v1'
  | 'crm.tag.lead.remove.v1'
  | 'crm.lead.created.v1'
  | 'crm.lead.captured.v1'

export type PaymentEventName =
  | 'checkout.page.access.v1'
  | 'checkout.transaction.created.v1'
  | 'checkout.transaction.paid.v1'
  | 'checkout.subscription.created.v1'
  | 'checkout.subscription.canceled.v1'
  | 'checkout.boleto.generated.v1'
  | 'checkout.pix.generated.v1'
  | 'cart.abandonment.v1'
  | 'card.refused.v1'
  | 'checkout.subscription.card.changed.v1'
  | 'pix.expired.v1'
  | 'trial.expired.v1'
  | 'overdue.boleto.v1'
  | 'checkout.refund.requested.v1'
  | 'checkout.payment.attempt.v1'

export type AllEventName = HermesEventName | CrmEventName | PaymentEventName

export type TriggerCategory = 'channel' | 'crm' | 'payment'

export type TriggerType = 'telegram' | 'whatsapp' | 'event'

export interface Trigger {
  id: string
  name: string
  description: string
  category: TriggerCategory
  type: TriggerType
  event: AllEventName
}
