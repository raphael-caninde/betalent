import { listener } from '@clickmax/base-events'
import { CheckoutBoletoGeneratedV1 } from '@clickmax/payments-events'
import { addDays, differenceInCalendarDays, subDays } from 'date-fns'
import { type OverdueBoletoSchema, UnitTypes } from '../queue/models.js'
import type { DispatcherContext } from './dispatcher.js'

export const CheckoutBoletoGeneratedV1Listener = listener(
  CheckoutBoletoGeneratedV1,
  async (ctx: DispatcherContext, data) => {
    const MAXIMUM_DAYS_TO_PROCESS_BOLETO_PAYMENT = 5
    const expirationDate = new Date(data.expirationDate)
    const yesterday = subDays(new Date(), 1)
    const todayAtMidnight = new Date(
      yesterday.setHours(
        expirationDate.getHours(),
        expirationDate.getMinutes(),
        expirationDate.getSeconds(),
        expirationDate.getMilliseconds(),
      ),
    )

    const job: OverdueBoletoSchema = {
      type: 'overdue_boleto',
      data: {
        eventData: data,
      },
      delay: {
        unit: UnitTypes.days,
        time: differenceInCalendarDays(
          addDays(expirationDate, MAXIMUM_DAYS_TO_PROCESS_BOLETO_PAYMENT),
          todayAtMidnight,
        ),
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
