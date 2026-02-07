import { kClickMaxEvent, listener } from '@clickmax/base-events'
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
  CheckoutTransactionErrorV1,
  CheckoutTransactionPaidV1,
  OverdueBoletoV1,
  PixExpiredV1,
  TrialExpiredV1,
} from '@clickmax/payments-events'
import type { FastifyInstance } from 'fastify'

const RegisterCheckoutTransactionCreatedV1Listener = listener(
  CheckoutTransactionCreatedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
      data,
      'CheckoutTransactionCreated',
      'Checkout',
      CheckoutTransactionCreatedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutTransactionPaidV1Listener = listener(
  CheckoutTransactionPaidV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
      data,
      'CheckoutTransactionPaid',
      'Checkout',
      CheckoutTransactionPaidV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutTransactionErrorV1Listener = listener(
  CheckoutTransactionErrorV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutTransactionErrorActivities(
      data,
      'CheckoutTransactionError',
      'Checkout',
      CheckoutTransactionErrorV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutPageAccessV1Listener = listener(
  CheckoutPageAccessV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
      data,
      'CheckoutPageAccess',
      'PageView',
      CheckoutPageAccessV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutSubscriptionCreatedV1Listener = listener(
  CheckoutSubscriptionCreatedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
      data,
      'CheckoutSubscriptionCreated',
      'Checkout',
      CheckoutSubscriptionCreatedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutBoletoGeneratedV1Listener = listener(
  CheckoutBoletoGeneratedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutActivities(
      data,
      'CheckoutBoletoGenerated',
      'Checkout',
      CheckoutBoletoGeneratedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutPixGeneratedV1Listener = listener(
  CheckoutPixGeneratedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutActivities(
      data,
      'CheckoutPixGenerated',
      'Checkout',
      CheckoutPixGeneratedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutChargebackRequestedV1Listener = listener(
  CheckoutChargebackRequestedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutActivities(
      data,
      'CheckoutChargebackRequested',
      'Checkout',
      CheckoutChargebackRequestedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutRefundRequestedV1Listener = listener(
  CheckoutRefundRequestedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutActivities(
      data,
      'CheckoutRefundRequested',
      'Checkout',
      CheckoutRefundRequestedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutSubscriptionCardChangedV1Listener = listener(
  CheckoutSubscriptionCardChangedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutActivities(
      data,
      'CheckoutSubscriptionCardChanged',
      'Checkout',
      CheckoutSubscriptionCardChangedV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterCheckoutSubscriptionCanceledV1Listener = listener(
  CheckoutSubscriptionCanceledV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutActivities(
      data,
      'CheckoutSubscriptionCanceled',
      'Checkout',
      CheckoutSubscriptionCanceledV1[kClickMaxEvent],
      ctx.log,
    )
  },
)

const RegisterTrialExpiredV1Listener = listener(
  TrialExpiredV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerExpiresOrRefusePaymentActivities(
      data,
      'TrialExpired',
      'Lead',
      TrialExpiredV1[kClickMaxEvent],
    )
  },
)

const RegisterCartAbandonmentV1Listener = listener(
  CartAbandonmentV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCartAbandonmentActivities(
      data,
      'CartAbandonment',
      'Cart',
      CartAbandonmentV1[kClickMaxEvent],
    )
  },
)

const RegisterOverdueBoletoV1Listener = listener(
  OverdueBoletoV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerExpiresOrRefusePaymentActivities(
      data,
      'OverdueBoleto',
      'PaymentFailedOrExpired',
      OverdueBoletoV1[kClickMaxEvent],
    )
  },
)

const RegisterPixExpiredV1Listener = listener(PixExpiredV1, async (ctx: FastifyInstance, data) => {
  await ctx.crmServices.leadsActivities.payments.registerExpiresOrRefusePaymentActivities(
    data,
    'PixExpired',
    'PaymentFailedOrExpired',
    PixExpiredV1[kClickMaxEvent],
  )
})

const RegisterCardRefusedV1Listener = listener(
  CardRefusedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerExpiresOrRefusePaymentActivities(
      data,
      'CardRefused',
      'PaymentFailedOrExpired',
      CardRefusedV1[kClickMaxEvent],
    )
  },
)

const RegisterCheckoutAttemptV1Listener = listener(
  CheckoutAttemptV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.payments.registerCheckoutAttemptActivities(
      data,
      'CheckoutAttempt',
      'Checkout',
      CheckoutAttemptV1[kClickMaxEvent],
    )
  },
)

export const PaymentsLeadActivitiesEvents = [
  CheckoutTransactionCreatedV1,
  CheckoutTransactionPaidV1,
  CheckoutTransactionErrorV1,
  CheckoutPageAccessV1,
  CheckoutSubscriptionCreatedV1,
  CheckoutBoletoGeneratedV1,
  CheckoutPixGeneratedV1,
  CheckoutChargebackRequestedV1,
  CheckoutRefundRequestedV1,
  CheckoutSubscriptionCardChangedV1,
  CheckoutSubscriptionCanceledV1,
  TrialExpiredV1,
  CartAbandonmentV1,
  OverdueBoletoV1,
  PixExpiredV1,
  CardRefusedV1,
  CheckoutAttemptV1,
]

export const PaymentsLeadActivitiesListeners = [
  RegisterCheckoutTransactionCreatedV1Listener,
  RegisterCheckoutTransactionPaidV1Listener,
  RegisterCheckoutTransactionErrorV1Listener,
  RegisterCheckoutPageAccessV1Listener,
  RegisterCheckoutSubscriptionCreatedV1Listener,
  RegisterCheckoutBoletoGeneratedV1Listener,
  RegisterCheckoutPixGeneratedV1Listener,
  RegisterCheckoutChargebackRequestedV1Listener,
  RegisterCheckoutRefundRequestedV1Listener,
  RegisterCheckoutSubscriptionCardChangedV1Listener,
  RegisterCheckoutSubscriptionCanceledV1Listener,
  RegisterTrialExpiredV1Listener,
  RegisterCartAbandonmentV1Listener,
  RegisterOverdueBoletoV1Listener,
  RegisterPixExpiredV1Listener,
  RegisterCardRefusedV1Listener,
  RegisterCheckoutAttemptV1Listener,
]
