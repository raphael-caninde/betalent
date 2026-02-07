import { event } from '@clickmax/base-events'
import { HttpsSchema, Nullable, StringEnum, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type AddressSchema = Static<typeof AddressSchema>
export const AddressSchema = Nullable(
  Type.Object({
    number: Nullable(Type.String()),
    street: Nullable(Type.String()),
    complement: Nullable(Type.String()),
    neighborhood: Nullable(Type.String()),
    city: Nullable(Type.String()),
    state: Nullable(Type.String()),
    country: Nullable(Type.String()),
    zipCode: Nullable(Type.String()),
  }),
)

export type IopayTransactionStatus = Static<typeof IopayTransactionStatus>
const IopayTransactionStatus = StringEnum([
  'succeeded',
  'canceled',
  'failed',
  'voided',
  'dispute',
  'charged_back',
  'pending',
])

/**
 * Evento disparado quando uma transação troca de status
 */
export const IoPayTransactionV1 = event('iopay.transaction.v1', {
  id: Type.String(),
  status: IopayTransactionStatus,
})

/**
 * Evento disparado quando um seller troca de status
 */
export const IoPaySellerV1 = event('iopay.seller.v1', {
  id: Type.String(),
  status: Type.Union([
    Type.Literal('pending'),
    Type.Literal('active'),
    Type.Literal('enabled'),
    Type.Literal('denied'),
    Type.Literal('deleted'),
    Type.Literal('disabled'),
  ]),
})

/**
 * Evento disparado quando uma transferência bancaria troca de status
 */
export const IoPayTransferV1 = event('iopay.transfer.v1', {
  id: Type.String(),
  status: Type.Union([
    Type.Literal('succeeded'),
    Type.Literal('pending'),
    Type.Literal('canceled'),
    Type.Literal('failed'),
  ]),
  reason: Type.String(),
  isAutomatic: Type.Boolean(),
  amount: Type.Number(),
  bankAccountId: Type.String(),
})

/**
 * Evento disparado quando uma subscription troca de status
 */
export const IoPaySubscriptionV1 = event('iopay.subscription.v1', {
  id: Type.String(),
  status: Type.String(),
})

/**
 * Evento disparado quando uma invoice troca de status
 */
export const IoPayInvoiceV1 = event('iopay.invoice.v1', {
  id: Type.String(),
  subscriptionId: Type.String(),
  status: Type.String(),
})

export const TransactionTypeSchema = Type.Union([
  Type.Literal('pix'),
  Type.Literal('boleto'),
  Type.Literal('credit'),
])

/**
 * Evento disparado quando uma transação de checkout é criada
 */
export const CheckoutTransactionCreatedV1 = event('checkout.transaction.created.v1', {
  buyerEmail: Type.String(),
  buyerId: Uuid,
  buyerName: Type.String(),
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
  type: TransactionTypeSchema,
})

/**
 * Evento disparado quando uma transação de checkout é paga
 */
export const CheckoutTransactionPaidV1 = event('checkout.transaction.paid.v1', {
  buyerEmail: Type.String(),
  buyerId: Uuid,
  buyerName: Type.String(),
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
  type: TransactionTypeSchema,
  orderBumps: Type.Optional(Type.Array(Uuid)),
})

/**
 * Evento disparado quando uma transação de checkout falha
 */
export const CheckoutTransactionErrorV1 = event('checkout.transaction.error.v1', {
  buyerEmail: Type.String(),
  buyerId: Type.Optional(Type.String()),
  buyerName: Type.String(),
  offerId: Type.String(),
  ownerId: Type.String(),
  projectId: Type.String(),
  type: TransactionTypeSchema,
})

/**
 * Evento disparado quando um usuário acessa a página de checkout
 */
export const CheckoutPageAccessV1 = event('checkout.page.access.v1', {
  buyerEmail: Type.String(),
  buyerId: Type.Optional(Uuid),
  buyerName: Type.String(),
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
})

/**
 * Evento disparado quando uma subscription é criada
 */
export const CheckoutSubscriptionCreatedV1 = event('checkout.subscription.created.v1', {
  buyerEmail: Type.String(),
  buyerId: Uuid,
  buyerName: Type.String(),
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  subscriptionId: Uuid,
})

/**
 * Evento disparado quando um produto com area de membros é comprado
 */
export const MembershipUserCreationV1 = event('membership.user.creation.v1', {
  buyer: Type.Object({
    email: Type.String(),
    name: Type.String(),
    document: Nullable(Type.String()),
    telephone: Nullable(
      Type.Object({
        number: Type.String(),
        countryCode: Type.String(),
        areaCode: Type.String(),
      }),
    ),
    address: AddressSchema,
  }),
  offer: Type.Object({
    platform: Type.String(),
    url: Nullable(HttpsSchema),
    productId: Type.String(),
    tokens: Type.Object({
      apiKey: Type.String(),
      apiSecret: Nullable(Type.String()),
    }),
  }),
})

/**
 * Evento disparado quando um seller é criado
 */
export const SellerCreatedV1 = event('seller.created.v1', {
  firstName: Type.String(),
  lastName: Type.String(),
  email: Type.String(),
  id: Type.String({ format: 'uuid' }),
})

/**
 * Evento disparado quando uma transação Pagar.me troca de status
 */
export const PagarmeTransactionV1 = event('pagarme.transaction.v1', {
  id: Type.String(),
  status: StringEnum([
    'authorized_pending_capture',
    'not_authorized',
    'captured',
    'partial_capture',
    'waiting_payment',
    'paid',
    'pending_refund',
    'partial_refunded',
    'refunded',
    'chargedback',
    'error_on_refunding',
    'with_error',
    'failed',
    'generated',
    'viewed',
    'underpaid',
    'overpaid',
    'processing',
    'pending',
    'waiting_cancellation',
    'voided',
    'partial_void',
    'error_on_voiding',
    'succeeded',
  ]),
})

/**
 * Evento disparado quando um seller Pagar.me troca de status
 */
export const PagarmeSellerV1 = event('pagarme.seller.v1', {
  id: Type.String(),
  status: StringEnum([
    'registration',
    'affiliation',
    'active',
    'refused',
    'suspended',
    'blocked',
    'inactive',
  ]),
})

/**
 * Evento disparado quando uma assinatura Pagar.me troca de status
 */
export const PagarmeSubscriptionV1 = event('pagarme.subscription.v1', {
  id: Type.String(),
  status: StringEnum(['active', 'canceled', 'future', 'failed']),
})

/**
 * Evento disparado quando uma transferência bancaria troca de status
 */
export const PagarmeTransferV1 = event('pagarme.transfer.v1', {
  id: Type.String(),
  status: StringEnum(['created', 'pending', 'processing', 'transferred', 'failed', 'canceled']),
  reason: Type.String(),
  isAutomatic: Type.Boolean(),
  amount: Type.Number(),
  bankAccountId: Type.String(),
})

/**
 * Evento disparado quando uma invoice troca de status
 */
export const PagarmeInvoiceV1 = event('pagarme.invoice.v1', {
  id: Type.String(),
  subscriptionId: Type.String(),
  status: StringEnum(['pending', 'paid', 'canceled', 'scheduled', 'failed']),
})

/**
 * Evento disparado quando um boleto é impresso
 */
export const CheckoutBoletoGeneratedV1 = event('checkout.boleto.generated.v1', {
  buyerId: Uuid,
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
  expirationDate: Type.String({ format: 'date-time' }),
})

/**
 * Evento disparado quando um pix é gerado
 */
export const CheckoutPixGeneratedV1 = event('checkout.pix.generated.v1', {
  buyerId: Uuid,
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
  expirationDate: Type.String({ format: 'date-time' }),
})

/**
 * Evento disparado quando um estorno é solicitado
 */
export const CheckoutChargebackRequestedV1 = event('checkout.chargeback.requested.v1', {
  buyerId: Uuid,
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
})

/**
 * Evento disparado quando um reembolso é solicitado
 */
export const CheckoutRefundRequestedV1 = event('checkout.refund.requested.v1', {
  buyerId: Uuid,
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
})

/**
 * Evento disparado quando o cartão da assinatura é alterado
 */ export const CheckoutSubscriptionCardChangedV1 = event(
  'checkout.subscription.card.changed.v1',
  {
    buyerId: Uuid,
    leadId: Type.Optional(Uuid),
    offerId: Uuid,
    ownerId: Uuid,
    projectId: Uuid,
    subscriptionId: Uuid,
  },
)

/**
 * Evento disparado quando uma assinatura é cancelada
 */
export const CheckoutSubscriptionCanceledV1 = event('checkout.subscription.canceled.v1', {
  buyerId: Uuid,
  leadId: Type.Optional(Uuid),
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  subscriptionId: Uuid,
})

/**
 * Evento disparado quando uma assinatura trial expira
 */

export const TrialExpiredV1 = event('trial.expired.v1', {
  buyerId: Uuid,
  leadId: Uuid,
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
})

/**
 * Evento disparado quando uma página de checkout é abandonada sem a compra do produto
 */
export const CartAbandonmentV1 = event('cart.abandonment.v1', {
  leadId: Uuid,
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
})

export const OverdueBoletoV1 = event('overdue.boleto.v1', {
  buyerId: Uuid,
  leadId: Uuid,
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
})

export const PixExpiredV1 = event('pix.expired.v1', {
  buyerId: Uuid,
  leadId: Uuid,
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  transactionId: Uuid,
})

export const CardRefusedV1 = event('card.refused.v1', {
  buyerId: Type.Optional(Uuid),
  leadId: Uuid,
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  cardLastDigits: Type.String(),
  error: Type.Unknown(),
})

export const CheckoutAttemptV1 = event('checkout.attempt.v1', {
  buyerId: Type.Optional(Uuid),
  leadId: Uuid,
  offerId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  jobId: Type.Optional(Uuid),
})

export const CheckoutInternalV1 = event('checkout.internal.v1', {
  ownerId: Uuid,
  buyer: Type.Object({
    email: Type.String(),
    document: Type.String(),
    code: Type.String(),
    name: Type.String(),
    telephone: Type.Object({
      countryCode: Type.Optional(Type.String()),
      areaCode: Type.Optional(Type.String()),
      number: Type.Optional(Type.String()),
    }),
    address: Type.Optional(AddressSchema),
  }),
  platformExternalId: Type.Optional(Type.String()),
  status: Type.String(),
  value: Type.Number(),
  product: Type.String(),
  offer: Type.String(),
  order: Type.String(),
  transaction: Type.String(),
  subscription: Type.Optional(Type.String()),
  method: Type.String(),
  trial: Type.Optional(Type.Number()),
  accessFor: Type.Optional(Type.Number()),
  installments: Type.Optional(Type.Number()),
  subscriptionInterval: Type.Optional(Type.Number()),
  canceledAt: Type.Optional(Type.String()),
  createdAt: Type.Optional(Type.String()),
  platform: Type.String(),
})
