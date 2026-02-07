import { listener } from '@clickmax/base-events'
import { IoPayInvoiceV1 } from '@clickmax/payments-events'
import { getGatewayProvider } from '../gateways/providers/factory.js'
import type { DispatcherContext } from './dispatcher.js'

export const IoPayInvoiceV1Listener = listener(
  IoPayInvoiceV1,
  async (ctx: DispatcherContext, data) => {
    const gateway = await ctx.paymentsServices!.gateway.getGateway('iopay')
    const provider = await getGatewayProvider(gateway)
    ctx.logger?.debug(data, 'createOrUpdateInvoiceByExternalId')
    if (data.status !== 'pending') {
      await ctx.paymentsServices!.subscription.createOrUpdateInvoiceByExternalId(
        data.subscriptionId,
        data.id,
        data.status,
        provider,
        ctx.logger,
      )
    }
  },
)
