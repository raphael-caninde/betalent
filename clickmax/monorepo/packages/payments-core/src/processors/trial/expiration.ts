import { addDays, isSameDay } from 'date-fns'
import type { ProcessorContext } from '../../queue/context.js'

export async function processExpiredTrial(context: ProcessorContext) {
  async function getExpiredSubscriptions() {
    const subscriptions = await context.paymentsDb
      .selectFrom('Subscriptions')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .select([
        'Subscriptions.id as transactionId',
        'Subscriptions.createdAt',
        'Recurrences.gracePeriod',
        'Recurrences.offerId',
        'Recurrences.sellerId as ownerId',
        'Buyers.name as buyerName',
        'Buyers.email as buyerEmail',
        'Buyers.telephone as buyerTelephone',
        'Buyers.id as buyerId',
      ])
      .where('Subscriptions.status', '=', 'active')
      .where('GatewayRecurrences.status', '=', 'active')
      .where('Recurrences.gracePeriod', '>', 0)
      .where('Recurrences.deletedAt', 'is', null)
      .execute()

    const today = new Date()
    const trialsExpiringToday = subscriptions.filter((subscription) => {
      const expirationDate = addDays(subscription.createdAt, subscription.gracePeriod)
      return isSameDay(today, expirationDate)
    })

    return trialsExpiringToday
  }

  async function includeProjectIds(
    expiredSubscriptions: Awaited<ReturnType<typeof getExpiredSubscriptions>>,
  ) {
    const offerIds = expiredSubscriptions.map((s) => s.offerId)

    const projects = await context.productsDb
      .selectFrom('Offers')
      .innerJoin('Products', 'Products.id', 'Offers.productId')
      .select(['Offers.id as offerId', 'Products.projectId'])
      .$if(!!offerIds.length, (eb) => eb.where('Offers.id', 'in', offerIds))
      .execute()

    const enrichedSubscriptions = expiredSubscriptions
      .map((subscription) => ({
        ...subscription,
        projectId: projects.find((p) => p.offerId === subscription.offerId)?.projectId,
      }))
      .filter((s) => s.projectId !== undefined) as Array<
      (typeof expiredSubscriptions)[0] & { projectId: string }
    >
    return enrichedSubscriptions
  }

  async function handleExpiredTrialEvents() {
    const expiredSubscriptions = await getExpiredSubscriptions()

    if (!expiredSubscriptions.length) {
      context.log.info(`No expired trial subscriptions found today (${new Date().toDateString()})`)
      return
    }

    const enrichedSubscriptions = await includeProjectIds(expiredSubscriptions)

    const eventsPromises = enrichedSubscriptions.map(async (sub) => {
      const {
        ownerId,
        projectId,
        buyerEmail,
        buyerName,
        buyerTelephone,
        buyerId,
        offerId,
        transactionId,
      } = sub

      const leadId = (
        await context.paymentsServices.leads.getOrCreateLead(
          {
            ownerId,
            projectId,
            email: buyerEmail,
            fullName: buyerName,
            telephone: buyerTelephone,
            buyerId,
          },
          context.log,
        )
      ).id

      // Dispatching events
      await context.dispatcher.dispatch(
        'trial.expired.v1',
        {
          buyerId,
          offerId,
          ownerId,
          projectId,
          transactionId,
          leadId,
        },
        { logger: context.log, mode: 'realtime' },
      )
    })

    await Promise.all(eventsPromises)
  }

  await handleExpiredTrialEvents()

  return true
}
