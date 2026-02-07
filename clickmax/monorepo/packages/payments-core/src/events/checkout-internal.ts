import { listener } from '@clickmax/base-events'
import { CheckoutInternalV1 } from '@clickmax/payments-events'
import type { DispatcherContext } from './dispatcher.js'

export const CheckoutInternalV1Listener = listener(
  CheckoutInternalV1,
  async (ctx: DispatcherContext, data) => {
    await ctx.paymentsServices!.checkoutInternal.processInternalCheckout(data, ctx.logger)
  },
)
