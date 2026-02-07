import type { Trigger } from '@/entities/triggers/model/trigger-contracts'

export const TRIGGERS: Trigger[] = [
  {
    id: 'telegram',
    name: 'Telegram',
    description: 'Dispara quando o usuário interage com o bot do Telegram',
    category: 'channel',
    type: 'telegram',
    event: 'hermes.telegram.chat.start.v1',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    description: 'Dispara quando o usuário envia a primeira mensagem no WhatsApp',
    category: 'channel',
    type: 'whatsapp',
    event: 'hermes.whatsapp.chat.start.v1',
  },
  {
    id: 'tag-applied',
    name: 'Tag Aplicada',
    description: 'Dispara quando uma tag é aplicada a um lead',
    category: 'crm',
    type: 'event',
    event: 'crm.tag.lead.apply.v1',
  },
  {
    id: 'tag-removed',
    name: 'Tag Removida',
    description: 'Dispara quando uma tag é removida de um lead',
    category: 'crm',
    type: 'event',
    event: 'crm.tag.lead.remove.v1',
  },
  {
    id: 'lead-created',
    name: 'Lead Criado',
    description: 'Dispara quando um novo lead é criado',
    category: 'crm',
    type: 'event',
    event: 'crm.lead.created.v1',
  },
  {
    id: 'lead-captured',
    name: 'Lead Capturado',
    description: 'Dispara quando um lead é capturado',
    category: 'crm',
    type: 'event',
    event: 'crm.lead.captured.v1',
  },
  {
    id: 'page-access',
    name: 'Acesso à Página',
    description: 'Dispara quando o usuário acessa uma página de checkout',
    category: 'payment',
    type: 'event',
    event: 'checkout.page.access.v1',
  },
  {
    id: 'transaction-created',
    name: 'Transação Criada',
    description: 'Dispara quando uma transação é criada',
    category: 'payment',
    type: 'event',
    event: 'checkout.transaction.created.v1',
  },
  {
    id: 'transaction-paid',
    name: 'Transação Paga',
    description: 'Dispara quando uma transação é paga com sucesso',
    category: 'payment',
    type: 'event',
    event: 'checkout.transaction.paid.v1',
  },
  {
    id: 'subscription-created',
    name: 'Assinatura Criada',
    description: 'Dispara quando uma assinatura é criada',
    category: 'payment',
    type: 'event',
    event: 'checkout.subscription.created.v1',
  },
  {
    id: 'subscription-canceled',
    name: 'Assinatura Cancelada',
    description: 'Dispara quando uma assinatura é cancelada',
    category: 'payment',
    type: 'event',
    event: 'checkout.subscription.canceled.v1',
  },
  {
    id: 'boleto-generated',
    name: 'Boleto Gerado',
    description: 'Dispara quando um boleto é gerado',
    category: 'payment',
    type: 'event',
    event: 'checkout.boleto.generated.v1',
  },
  {
    id: 'pix-generated',
    name: 'PIX Gerado',
    description: 'Dispara quando um PIX é gerado',
    category: 'payment',
    type: 'event',
    event: 'checkout.pix.generated.v1',
  },
  {
    id: 'cart-abandonment',
    name: 'Carrinho Abandonado',
    description: 'Dispara quando um carrinho é abandonado',
    category: 'payment',
    type: 'event',
    event: 'cart.abandonment.v1',
  },
  {
    id: 'card-refused',
    name: 'Cartão Recusado',
    description: 'Dispara quando um cartão é recusado',
    category: 'payment',
    type: 'event',
    event: 'card.refused.v1',
  },
  {
    id: 'card-changed',
    name: 'Cartão de crédito de assinatura alterado',
    description: 'Dispara quando a assinatura tem seu cartão principal alterado',
    category: 'payment',
    type: 'event',
    event: 'checkout.subscription.card.changed.v1',
  },
  {
    id: 'pix-expired',
    name: 'Pix Expirado',
    description: 'Dispara quando um Pix expira',
    category: 'payment',
    type: 'event',
    event: 'pix.expired.v1',
  },
  {
    id: 'trial-expired',
    name: 'Trial Expirado',
    description: 'Dispara quando um trial expira',
    category: 'payment',
    type: 'event',
    event: 'trial.expired.v1',
  },
  {
    id: 'overdue-boleto',
    name: 'Boleto Vencido',
    description: 'Dispara quando um boleto vence',
    category: 'payment',
    type: 'event',
    event: 'overdue.boleto.v1',
  },
  {
    id: 'refund-requested',
    name: 'Reembolso Solicitado',
    description: 'Dispara quando um reembolso é solicitado',
    category: 'payment',
    type: 'event',
    event: 'checkout.refund.requested.v1',
  },
  {
    id: 'payment-attempt',
    name: 'Tentativa de Pagamento',
    description: 'Dispara quando uma tentativa de pagamento é feita',
    category: 'payment',
    type: 'event',
    event: 'checkout.payment.attempt.v1',
  },
]

export function getAllTriggers(): Trigger[] {
  return TRIGGERS
}

export function getTriggerBySearchTerm(searchTerm: string): Trigger[] {
  const term = searchTerm.toLowerCase()
  return TRIGGERS.filter(
    (trigger) =>
      trigger.name.toLowerCase().includes(term) || trigger.description.toLowerCase().includes(term),
  )
}

export function getTriggerById(id: string): Trigger | undefined {
  return TRIGGERS.find((trigger) => trigger.id === id)
}
