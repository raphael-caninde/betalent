import {
  CardRefusedV1,
  CartAbandonmentV1,
  CheckoutAttemptV1,
  CheckoutBoletoGeneratedV1,
  CheckoutChargebackRequestedV1,
  CheckoutPageAccessV1,
  CheckoutPixGeneratedV1,
  CheckoutRefundRequestedV1,
  CheckoutSubscriptionCanceledV1,
  CheckoutSubscriptionCardChangedV1,
  CheckoutSubscriptionCreatedV1,
  CheckoutTransactionCreatedV1,
  CheckoutTransactionPaidV1,
  OverdueBoletoV1,
  PixExpiredV1,
  TrialExpiredV1,
} from '@clickmax/payments-events'
import type { Static } from '@sinclair/typebox'
import { createTriggerEvent } from '../base-event.js'

export type TriggerEventCheckoutTransactionCreatedSchema = Static<
  typeof TriggerEventCheckoutTransactionCreatedSchema
>
export const TriggerEventCheckoutTransactionCreatedSchema = createTriggerEvent(
  'event',
  CheckoutTransactionCreatedV1,
  ['offerId', 'ownerId', 'projectId', 'type'],
  { $id: 'TriggerEventCheckoutTransactionCreated' },
)

export type TriggerEventCheckoutTransactionPaidSchema = Static<
  typeof TriggerEventCheckoutTransactionPaidSchema
>
export const TriggerEventCheckoutTransactionPaidSchema = createTriggerEvent(
  'event',
  CheckoutTransactionPaidV1,
  ['offerId', 'ownerId', 'projectId', 'type'],
  { $id: 'TriggerEventCheckoutTransactionPaid' },
)

export type TriggerEventCheckoutPageAccessSchema = Static<
  typeof TriggerEventCheckoutPageAccessSchema
>
export const TriggerEventCheckoutPageAccessSchema = createTriggerEvent(
  'event',
  CheckoutPageAccessV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutPageAccess' },
)

export type TriggerEventCheckoutSubscriptionCreatedSchema = Static<
  typeof TriggerEventCheckoutSubscriptionCreatedSchema
>
export const TriggerEventCheckoutSubscriptionCreatedSchema = createTriggerEvent(
  'event',
  CheckoutSubscriptionCreatedV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutSubscriptionCreated' },
)

export type TriggerEventCheckoutBoletoGeneratedSchema = Static<
  typeof TriggerEventCheckoutBoletoGeneratedSchema
>
export const TriggerEventCheckoutBoletoGeneratedSchema = createTriggerEvent(
  'event',
  CheckoutBoletoGeneratedV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutBoletoGenerated' },
)

export type TriggerEventCheckoutPixGeneratedSchema = Static<
  typeof TriggerEventCheckoutPixGeneratedSchema
>
export const TriggerEventCheckoutPixGeneratedSchema = createTriggerEvent(
  'event',
  CheckoutPixGeneratedV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutPixGenerated' },
)

export type TriggerEventCheckoutChargebackRequestedSchema = Static<
  typeof TriggerEventCheckoutChargebackRequestedSchema
>
export const TriggerEventCheckoutChargebackRequestedSchema = createTriggerEvent(
  'event',
  CheckoutChargebackRequestedV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutChargebackRequested' },
)

export type TriggerEventCheckoutRefundRequestedSchema = Static<
  typeof TriggerEventCheckoutRefundRequestedSchema
>
export const TriggerEventCheckoutRefundRequestedSchema = createTriggerEvent(
  'event',
  CheckoutRefundRequestedV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutRefundRequested' },
)

export type TriggerEventCheckoutSubscriptionCardChangedSchema = Static<
  typeof TriggerEventCheckoutSubscriptionCardChangedSchema
>
export const TriggerEventCheckoutSubscriptionCardChangedSchema = createTriggerEvent(
  'event',
  CheckoutSubscriptionCardChangedV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutSubscriptionCardChanged' },
)

export type TriggerEventCheckoutSubscriptionCanceledSchema = Static<
  typeof TriggerEventCheckoutSubscriptionCanceledSchema
>
export const TriggerEventCheckoutSubscriptionCanceledSchema = createTriggerEvent(
  'event',
  CheckoutSubscriptionCanceledV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCheckoutSubscriptionCanceled' },
)

export type TriggerEventCartAbandonmentSchema = Static<typeof TriggerEventCartAbandonmentSchema>
export const TriggerEventCartAbandonmentSchema = createTriggerEvent(
  'event',
  CartAbandonmentV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCartAbandonment' },
)

export type TriggerEventOverdueBoletoSchema = Static<typeof TriggerEventOverdueBoletoSchema>
export const TriggerEventOverdueBoletoSchema = createTriggerEvent(
  'event',
  OverdueBoletoV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventOverdueBoleto' },
)

export type TriggerEventPixExpiredSchema = Static<typeof TriggerEventPixExpiredSchema>
export const TriggerEventPixExpiredSchema = createTriggerEvent(
  'event',
  PixExpiredV1,
  ['offerId', 'ownerId', 'projectId', 'buyerId', 'transactionId'],
  { $id: 'TriggerEventPixExpired' },
)

export type TriggerEventTrialExpiredSchema = Static<typeof TriggerEventTrialExpiredSchema>
export const TriggerEventTrialExpiredSchema = createTriggerEvent(
  'event',
  TrialExpiredV1,
  ['offerId', 'ownerId', 'projectId', 'leadId', 'transactionId'],
  { $id: 'TriggerEventTrialExpired' },
)

export type TriggerEventCardRefusedSchema = Static<typeof TriggerEventCardRefusedSchema>
export const TriggerEventCardRefusedSchema = createTriggerEvent(
  'event',
  CardRefusedV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventCardRefused' },
)

export type TriggerEventAttemptPaymentSchema = Static<typeof TriggerEventAttemptPaymentSchema>
export const TriggerEventAttemptPaymentSchema = createTriggerEvent(
  'event',
  CheckoutAttemptV1,
  ['offerId', 'ownerId', 'projectId'],
  { $id: 'TriggerEventAttemptPayment' },
)
