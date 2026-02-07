import { listener } from '@clickmax/base-events'
import { IoPayTransactionV1, type IopayTransactionStatus } from '@clickmax/payments-events'
import { getGatewayProvider } from '../gateways/providers/factory.js'
import type { DispatcherContext } from './dispatcher.js'

function convertTransactionStatus(
  status: IopayTransactionStatus,
): 'pending' | 'paid' | 'canceled' | 'refunded' | 'chargedBack' | 'dispute' | 'failed' {
  switch (status) {
    case 'succeeded':
      return 'paid' as const
    case 'canceled':
      return 'canceled' as const
    case 'voided':
      return 'refunded' as const
    case 'dispute':
      return 'dispute' as const
    case 'charged_back':
      return 'chargedBack' as const
    case 'pending':
      return 'pending' as const
    default:
      return 'failed' as const
  }
}

export const IoPayTransactionV1Listener = listener(
  IoPayTransactionV1,
  async (ctx: DispatcherContext, data) => {
    const gateway = await ctx.paymentsServices!.gateway.getGateway('iopay')
    const provider = await getGatewayProvider(gateway)

    try {
      await ctx.paymentsServices!.transaction.updateTransactionStatusByExternalId(
        data.id,
        convertTransactionStatus(data.status),
        provider,
        ctx.logger,
      )
    } catch (error) {
      if (error instanceof Error && error.message === 'Transaction not found') {
        return
      }

      throw error
    }
  },
)
