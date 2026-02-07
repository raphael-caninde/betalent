import { listener } from '@clickmax/base-events'
import { CheckoutPixGeneratedV1 } from '@clickmax/payments-events'
import { differenceInMinutes } from 'date-fns'
import { type PixExpiredSchema, UnitTypes } from '../queue/models.js'
import type { DispatcherContext } from './dispatcher.js'

export const CheckoutPixGeneratedV1Listener = listener(
  CheckoutPixGeneratedV1,
  async (ctx: DispatcherContext, data) => {
    const job: PixExpiredSchema = {
      type: 'pix_expired',
      data: {
        eventData: data,
      },
      delay: {
        unit: UnitTypes.minutes,
        time: differenceInMinutes(data.expirationDate, new Date()) + 1,
      },
    }

    await Promise.all([
      ctx.jobDispatcher!.sendJob(job),
      ctx.paymentsServices.transaction.sendsNotificationOfPixAndBoletoGeneratedToApp({
        data,
        log: ctx.logger,
      }),
    ])
  },
)
