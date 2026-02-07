import { listener } from '@clickmax/base-events'
import { CheckoutTransactionPaidV1 } from '@clickmax/payments-events'
import type { DispatcherContext } from './dispatcher.js'

export const CheckoutTransactionPaidV1Listener = listener(
  CheckoutTransactionPaidV1,
  async (ctx: DispatcherContext, data) => {
    await ctx.paymentsServices?.transaction.sendsSalesNotificationToApp({ data, log: ctx.logger })
  },
)
