import { listener } from '@clickmax/base-events'
import type { WithdrawStatus } from '@clickmax/models/payments'
import { IoPayTransferV1 } from '@clickmax/payments-events'
import type { DispatcherContext } from './dispatcher.js'

function convertTransferStatus(
  status: 'succeeded' | 'canceled' | 'failed' | 'pending',
): WithdrawStatus {
  switch (status) {
    case 'succeeded':
      return 'completed' as const
    case 'pending':
      return 'pending' as const
    case 'canceled':
      return 'canceled' as const
    default:
      return 'failed' as const
  }
}

export const IoPayTransferV1Listener = listener(
  IoPayTransferV1,
  async (ctx: DispatcherContext, data) => {
    await ctx.paymentsServices!.withdraw.updateOrCreateWithdrawStatus(
      data.id,
      convertTransferStatus(data.status),
      data.reason,
      data.isAutomatic,
      data.amount,
      data.bankAccountId,
    )
  },
)
