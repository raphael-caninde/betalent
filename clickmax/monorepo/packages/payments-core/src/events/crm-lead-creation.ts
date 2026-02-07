import { listener } from '@clickmax/base-events'
import { CrmLeadCreateV1 } from '@clickmax/crm-events'
import { type CartAbandonmentSchema, UnitTypes } from '../queue/models.js'
import type { DispatcherContext } from './dispatcher.js'

export const CrmLeadCreateV1Listener = listener(
  CrmLeadCreateV1,
  async (ctx: DispatcherContext, data) => {
    const job: CartAbandonmentSchema = {
      type: 'cart_abandonment',
      data: {
        eventData: data,
      },
      delay: {
        // Check if offer was purchased in 15 minutes
        unit: UnitTypes.minutes,
        time: 15,
      },
    }
    await ctx.jobDispatcher!.sendJob(job)
  },
)
