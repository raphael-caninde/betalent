import type { ProcessorContext } from '../../queue/context.js'
import type { PlansSubscriptionCancelOrPauseSchema } from '../../queue/models.js'

export async function processPlansSubscriptionCancelOrPause(
  _data: PlansSubscriptionCancelOrPauseSchema | null,
  context: ProcessorContext,
) {
  const { log } = context

  log.info('Starting plans subscription cancel or pause job')

  const plansSubscriptionChanges = await context.paymentsDb
    .selectFrom('PlansSubscriptionChanges')
    .where('status', 'in', ['pending', 'waitingTillExpiration'])
    .where('scheduledExpirationDate', 'is not', null)
    .selectAll()
    .execute()

  log.info(`Found ${plansSubscriptionChanges.length} pending plans subscription changes`)

  const report = {
    totalQueued: plansSubscriptionChanges.length,
    expirationDateReached: 0,
    canceled: 0,
    paused: 0,
    failedToProcess: 0,
  }

  for (const plansSubscriptionChange of plansSubscriptionChanges) {
    const { type, ownerId, scheduledExpirationDate } = plansSubscriptionChange
    try {
      const isExpired = checkIfExpirationDateIsReached(scheduledExpirationDate)
      if (!isExpired) {
        continue
      }

      const status = type === 'Cancel' ? 'canceled' : 'paused'
      const pausedAt = type === 'Pause' ? new Date() : null
      const canceledAt = type === 'Cancel' ? new Date() : null

      report.expirationDateReached++
      if (type === 'Cancel') report.canceled++
      if (type === 'Pause') report.paused++

      await Promise.all([
        context.apiDb
          .updateTable('Users')
          .where('id', '=', ownerId)
          .set('status', status)
          .executeTakeFirst(),

        context.paymentsDb
          .updateTable('PlansSubscriptionChanges')
          .where('id', '=', plansSubscriptionChange.id)
          .set({
            pausedAt,
            canceledAt,
            status,
          })
          .executeTakeFirst(),
      ])
    } catch (error) {
      report.failedToProcess++
      log.error(
        { error, plansSubscriptionChange },
        'Error processing plans subscription cancel or pause',
      )
    }
  }

  log.info(report, 'Plans subscription cancel or pause job report')
}

function checkIfExpirationDateIsReached(scheduledExpirationDate: Date | null) {
  if (!scheduledExpirationDate) {
    return false
  }

  return scheduledExpirationDate.getTime() < Date.now()
}
