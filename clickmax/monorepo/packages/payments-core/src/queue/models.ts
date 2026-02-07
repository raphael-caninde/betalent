import { CrmLeadCreateV1 } from '@clickmax/crm-events'
import { Nullable, Uuid } from '@clickmax/models/base'
import { OfferSchema } from '@clickmax/models/products'
import { CheckoutBoletoGeneratedV1, CheckoutPixGeneratedV1 } from '@clickmax/payments-events'
import { type Static, Type } from '@sinclair/typebox'
import type { Job, Queue, Worker } from 'bullmq'
import { OneClickBuyPayload } from '../buyers/models.js'
import { CheckoutOffer } from '../checkout/models.js'

// Enum types
export enum JobTypes {
  overdue_boleto = 'overdue_boleto',
  cart_abandonment = 'cart_abandonment',
  trial_expired = 'trial_expired',
  pix_expired = 'pix_expired',
  pending_pix = 'pending_pix',
  checkout_offer = 'checkout_offer',
  single_purchase_renewal = 'single_purchase_renewal',
  plans_subscription_cancel_or_pause = 'plans_subscription_cancel_or_pause',
}
export const JobTypesKeys = Object.keys(JobTypes).sort() as JobTypes[]

// Enum units
export enum UnitTypes {
  seconds = 'seconds',
  minutes = 'minutes',
  hours = 'hours',
  days = 'days',
}

// Delay
export type DelaySchema = Static<typeof DelaySchema>
export const DelaySchema = Type.Object({
  unit: Type.Enum(UnitTypes),
  time: Type.Integer({ minimum: 1 }),
})

// Events
// Trial Expired
export type TrialExpiredSchema = Static<typeof TrialExpiredSchema>
export const TrialExpiredSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  data: Type.Null(),
  type: Type.Literal('trial_expired'),
  delay: Type.Optional(DelaySchema),
})

export type ScheduledTrialExpiredSchema = Static<typeof ScheduledTrialExpiredSchema>
export const ScheduledTrialExpiredSchema = Type.Object({
  ...Type.Omit(TrialExpiredSchema, ['delay']).properties,
  cronTime: Type.String(),
})

// Cart Abandonment
export type CartAbandonmentSchema = Static<typeof CartAbandonmentSchema>
export const CartAbandonmentSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  type: Type.Literal('cart_abandonment'),
  data: Type.Object({
    eventData: CrmLeadCreateV1,
  }),
  delay: Type.Optional(DelaySchema),
})

// Overdue Boleto
export type OverdueBoletoSchema = Static<typeof OverdueBoletoSchema>
export const OverdueBoletoSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  type: Type.Literal('overdue_boleto'),
  data: Type.Object({
    eventData: CheckoutBoletoGeneratedV1,
  }),
  delay: Type.Optional(DelaySchema),
})

// Pix Expired
export type PixExpiredSchema = Static<typeof PixExpiredSchema>
export const PixExpiredSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  type: Type.Literal('pix_expired'),
  data: Type.Object({
    eventData: CheckoutPixGeneratedV1,
  }),
  delay: Type.Optional(DelaySchema),
})

// Pending Pix
export type PendingPixSchema = Static<typeof PendingPixSchema>
export const PendingPixSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  data: Type.Null(),
  type: Type.Literal('pending_pix'),
  delay: Type.Optional(DelaySchema),
})

export type ScheduledPendingPixSchema = Static<typeof ScheduledPendingPixSchema>
export const ScheduledPendingPixSchema = Type.Object({
  ...Type.Omit(PendingPixSchema, ['delay']).properties,
  cronTime: Type.String(),
})

// Single Purchase Renewal Base Schema
export type SinglePurchaseRenewalBaseSchema = Static<typeof SinglePurchaseRenewalBaseSchema>
export const SinglePurchaseRenewalBaseSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  data: Type.Null(),
  type: Type.Literal('single_purchase_renewal'),
})

// Single Purchase Renewal
export type SinglePurchaseRenewalSchema = Static<typeof SinglePurchaseRenewalSchema>
export const SinglePurchaseRenewalSchema = Type.Composite([
  SinglePurchaseRenewalBaseSchema,
  Type.Object({
    delay: Type.Optional(DelaySchema),
  }),
])

export type ScheduledSinglePurchaseRenewalSchema = Static<
  typeof ScheduledSinglePurchaseRenewalSchema
>
export const ScheduledSinglePurchaseRenewalSchema = Type.Composite([
  SinglePurchaseRenewalBaseSchema,
  Type.Object({
    cronTime: Type.String(),
  }),
])

// Checkout Offer Job
export type ProcessCheckoutOfferSchema = Static<typeof ProcessCheckoutOfferSchema>
export const ProcessCheckoutOfferSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  type: Type.Literal('checkout_offer'),
  data: Type.Object({
    checkoutOfferBody: CheckoutOffer,
    cmCookie: Type.String(),
    offer: Type.Object({
      id: Uuid,
      ownerId: Uuid,
      status: OfferSchema.properties.status,
      paymentMethods: OfferSchema.properties.paymentMethods,
      additionalInfo: OfferSchema.properties.additionalInfo,
      hash: OfferSchema.properties.hash,
      isRecurrent: Type.Boolean(),
      requiredAddress: OfferSchema.properties.requiredAddress,
      originalPrice: Type.Number(),
      newPrice: Nullable(Type.Number()),
      name: Type.String(),
      description: Nullable(Type.String()),
      supportEmail: OfferSchema.properties.supportEmail,
      projectId: Uuid,
      productId: Uuid,
    }),
    oneClickBuyData: Type.Optional(OneClickBuyPayload),
    orderBumps: Type.Array(
      Type.Object({
        id: Uuid,
        originalPrice: Type.Number(),
        newPrice: Nullable(Type.Number()),
      }),
    ),
    leadId: Uuid,
  }),
  delay: Type.Optional(DelaySchema),
})

export type ScheduledProcessCheckoutOfferSchema = Static<typeof ScheduledProcessCheckoutOfferSchema>
export const ScheduledProcessCheckoutOfferSchema = Type.Object({
  ...Type.Omit(ProcessCheckoutOfferSchema, ['delay']).properties,
  cronTime: Type.String(),
})

export type PlansSubscriptionCancelOrPauseSchema = Static<
  typeof PlansSubscriptionCancelOrPauseSchema
>
export const PlansSubscriptionCancelOrPauseSchema = Type.Object({
  jobId: Type.Optional(Uuid),
  type: Type.Literal(JobTypes.plans_subscription_cancel_or_pause),
  data: Type.Null(),
  delay: Type.Optional(DelaySchema),
})

export type ScheduledPlansSubscriptionCancelOrPauseSchema = Static<
  typeof ScheduledPlansSubscriptionCancelOrPauseSchema
>
export const ScheduledPlansSubscriptionCancelOrPauseSchema = Type.Composite([
  Type.Omit(PlansSubscriptionCancelOrPauseSchema, ['delay']),
  Type.Object({ cronTime: Type.String() }),
])

// Payments schemas
export type PaymentsJob = Job<PaymentsParamsSchema, void, string>
export type PaymentsQueue = Queue<PaymentsParamsSchema, void, string>
export type PaymentsWorkerType = Worker<PaymentsParamsSchema, void, string>

export type PaymentsParamsSchema = Static<typeof PaymentsParamsSchema>
export const PaymentsParamsSchema = Type.Union([
  OverdueBoletoSchema,
  CartAbandonmentSchema,
  TrialExpiredSchema,
  PixExpiredSchema,
  PendingPixSchema,
  ProcessCheckoutOfferSchema,
  SinglePurchaseRenewalSchema,
  PlansSubscriptionCancelOrPauseSchema,
])

// Scheduled payments schemas
export type ScheduledPaymentsJob = Job<ScheduledPaymentsParamsSchema, void, string>
export type ScheduledPaymentsQueue = Queue<ScheduledPaymentsParamsSchema, void, string>
export type ScheduledPaymentsWorkerType = Worker<ScheduledPaymentsParamsSchema, void, string>

export type ScheduledPaymentsParamsSchema = Static<typeof ScheduledPaymentsParamsSchema>
export const ScheduledPaymentsParamsSchema = Type.Union([
  ScheduledTrialExpiredSchema,
  ScheduledPendingPixSchema,
  ScheduledProcessCheckoutOfferSchema,
  ScheduledSinglePurchaseRenewalSchema,
  ScheduledPlansSubscriptionCancelOrPauseSchema,
])
