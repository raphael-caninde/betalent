import type {
  TriggerEventAttemptPayment,
  TriggerEventCardRefused,
  TriggerEventCartAbandonment,
  TriggerEventCheckoutBoletoGenerated,
  TriggerEventCheckoutChargebackRequested,
  TriggerEventCheckoutPageAccess,
  TriggerEventCheckoutPixGenerated,
  TriggerEventCheckoutRefundRequested,
  TriggerEventCheckoutSubscriptionCanceled,
  TriggerEventCheckoutSubscriptionCardChanged,
  TriggerEventCheckoutSubscriptionCreated,
  TriggerEventCheckoutTransactionCreated,
  TriggerEventCheckoutTransactionPaid,
  TriggerEventOverdueBoleto,
  TriggerEventPixExpired,
  TriggerEventTrialExpired,
} from '@clickmax/flows-sdk'
import { isEventTrigger } from '@/entities/workflow/lib/step-helpers/trigger/event-base'
import i18n from '@/shared/lib/i18n'
import { SelectOptionsFromDictionary } from '@/shared/lib/select-helpers'

export interface TriggerEventCheckoutMetadata {
  productId?: string
}

export type TransactionType =
  TriggerEventCheckoutTransactionCreated['triggerEventMatch']['type'] & {}

export const isTransactionCreatedEventStep = isEventTrigger('checkout.transaction.created.v1')

export const isTransactionPaidEventStep = isEventTrigger('checkout.transaction.paid.v1')

export const isSubscriptionCreatedEventStep = isEventTrigger('checkout.subscription.created.v1')

export const isPageAccessEventStep = isEventTrigger('checkout.page.access.v1')

export const isBoletoGeneratedEventStep = isEventTrigger('checkout.boleto.generated.v1')

export const isChargebackRequestedEventStep = isEventTrigger('checkout.chargeback.requested.v1')

export const isSubscriptionCardChangedEventStep = isEventTrigger(
  'checkout.subscription.card.changed.v1',
)

export const isPixGeneratedEventStep = isEventTrigger('checkout.pix.generated.v1')

export const isSubscriptionCanceledEventStep = isEventTrigger('checkout.subscription.canceled.v1')

export const isRefundRequestedEventStep = isEventTrigger('checkout.refund.requested.v1')

export const isCartAbandonmentEventStep = isEventTrigger('cart.abandonment.v1')

export const isPixExpiredEventStep = isEventTrigger('pix.expired.v1')

export const isTrialExpiredEventStep = isEventTrigger('trial.expired.v1')

export const isOverdueBoletoEventStep = isEventTrigger('overdue.boleto.v1')

export const isCardRefusedEventStep = isEventTrigger('card.refused.v1')

export const isAttemptPaymentEventStep = isEventTrigger('checkout.attempt.v1')

export type TriggerEventCheckoutTransaction =
  | TriggerEventCheckoutTransactionCreated
  | TriggerEventCheckoutTransactionPaid

export const isTransactionCheckoutEventStep = (
  step: unknown,
): step is OptionalStep<TriggerEventCheckoutTransaction> =>
  isTransactionCreatedEventStep(step) || isTransactionPaidEventStep(step)

export type TriggerEventCheckoutStep =
  | TriggerEventCheckoutTransactionCreated
  | TriggerEventCheckoutTransactionPaid
  | TriggerEventCheckoutSubscriptionCreated
  | TriggerEventCheckoutPageAccess
  | TriggerEventCheckoutBoletoGenerated
  | TriggerEventCheckoutChargebackRequested
  | TriggerEventCheckoutPixGenerated
  | TriggerEventCheckoutSubscriptionCanceled
  | TriggerEventCheckoutSubscriptionCardChanged
  | TriggerEventCheckoutRefundRequested
  | TriggerEventCartAbandonment
  | TriggerEventPixExpired
  | TriggerEventTrialExpired
  | TriggerEventOverdueBoleto
  | TriggerEventCardRefused
  | TriggerEventAttemptPayment

export const isCheckoutEventTriggerStep = (
  step: unknown,
): step is OptionalStep<TriggerEventCheckoutStep> =>
  isTransactionPaidEventStep(step) ||
  isTransactionCreatedEventStep(step) ||
  isSubscriptionCreatedEventStep(step) ||
  isPageAccessEventStep(step) ||
  isBoletoGeneratedEventStep(step) ||
  isSubscriptionCardChangedEventStep(step) ||
  isSubscriptionCanceledEventStep(step) ||
  isPixGeneratedEventStep(step) ||
  isRefundRequestedEventStep(step) ||
  isChargebackRequestedEventStep(step) ||
  isCartAbandonmentEventStep(step) ||
  isPixExpiredEventStep(step) ||
  isTrialExpiredEventStep(step) ||
  isOverdueBoletoEventStep(step) ||
  isCardRefusedEventStep(step) ||
  isAttemptPaymentEventStep(step)

function getCheckoutEventLabels(): Record<TriggerEventCheckoutStep['triggerEvent'], string> {
  const tEvents = i18n.t('nodes.trigger.event')

  return {
    'checkout.page.access.v1': tEvents.checkout.page.access.v1,
    'checkout.subscription.created.v1': tEvents.checkout.subscription.created.v1,
    'checkout.transaction.created.v1': tEvents.checkout.transaction.created.v1,
    'checkout.transaction.paid.v1': tEvents.checkout.transaction.paid.v1,
    'checkout.boleto.generated.v1': tEvents.checkout.boleto.generated.v1,
    'checkout.pix.generated.v1': tEvents.checkout.pix.generated.v1,
    'checkout.chargeback.requested.v1': tEvents.checkout.chargeback.requested.v1,
    'checkout.subscription.canceled.v1': tEvents.checkout.subscription.canceled.v1,
    'checkout.subscription.card.changed.v1': tEvents.checkout.subscription.card.changed.v1,
    'checkout.refund.requested.v1': tEvents.checkout.refund.requested.v1,
    'cart.abandonment.v1': tEvents.cart.abandonment.v1,
    'pix.expired.v1': tEvents.pix.expired.v1,
    'trial.expired.v1': tEvents.trial.expired.v1,
    'overdue.boleto.v1': tEvents.overdue.boleto.v1,
    'card.refused.v1': tEvents.card.refused.v1,
    'checkout.attempt.v1': tEvents.checkout.attempt.v1,
  }
}

export const getCheckoutEventOptions = () => SelectOptionsFromDictionary(getCheckoutEventLabels())
