import { subMinutes } from 'date-fns'
import type { ProcessorContext } from '../../queue/context.js'
import type { CartAbandonmentSchema } from '../../queue/models.js'
import { getAccessTime } from '../../util/getAccessTime.js'

export async function processAbandonedCart(data: CartAbandonmentSchema, context: ProcessorContext) {
  const DEFAULT_DELAY_TIME_IN_MINUTES = 15

  async function verifyPurchasedOffer(leadEmail: string, offerId: string) {
    // Extra 3 minutes to account for the delay in processing the event
    const accessTime = subMinutes(
      getAccessTime(data.delay?.unit, data.delay?.time || DEFAULT_DELAY_TIME_IN_MINUTES),
      3,
    )
    const transaction = await context.paymentsDb
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .select('Transactions.id')
      .where('Transactions.offerId', '=', offerId)
      .where('Buyers.email', '=', leadEmail)
      .where('Transactions.createdAt', '>=', accessTime)
      .executeTakeFirst()
    const subscription = await context.paymentsDb
      .selectFrom('Subscriptions')
      .innerJoin('GatewayRecurrences', 'GatewayRecurrences.id', 'Subscriptions.gatewayRecurrenceId')
      .innerJoin('Recurrences', 'Recurrences.id', 'GatewayRecurrences.recurrenceId')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .select('Subscriptions.id')
      .where('Recurrences.offerId', '=', offerId)
      .where('Buyers.email', '=', leadEmail)
      .where('Subscriptions.createdAt', '>=', accessTime)
      .executeTakeFirst()
    return !!(transaction || subscription)
  }

  async function getProjectId(offerId: string, projectId?: string) {
    if (projectId) return projectId
    const project = await context.productsDb
      .selectFrom('Offers')
      .innerJoin('Products', 'Products.id', 'Offers.productId')
      .select('Products.projectId')
      .where('Offers.id', '=', offerId)
      .executeTakeFirstOrThrow()
    return project?.projectId
  }

  async function handleCartAbandonmentEvent() {
    const { email, offerId, projectId, ownerId } = data.data.eventData
    const leadId = (
      await context.paymentsServices.leads.getOrCreateLead(
        {
          ownerId,
          email,
          projectId,
        },
        context.log,
      )
    ).id

    if (!offerId) {
      context.log.info(`No offerId found for lead email: ${email}`)
      return false
    }

    const projectIdDb = await getProjectId(offerId, projectId)
    const isOfferPurchased = await verifyPurchasedOffer(email, offerId)

    if (isOfferPurchased) {
      context.log.info(
        `The lead with email ${email} has already purchased the offer with id ${offerId}`,
      )
      return false
    }

    // Dispatching 'cart_abandonment' event
    await context.dispatcher.dispatch(
      'cart.abandonment.v1',
      {
        leadId,
        offerId,
        ownerId,
        projectId: projectIdDb,
      },
      { logger: context.log, mode: 'realtime' },
    )

    const [lead, offer] = await Promise.all([
      context.crmDb
        .selectFrom('Leads')
        .select([
          'Leads.name',
          'Leads.email',
          'Leads.city',
          'Leads.whatsappNumber',
          'Leads.telephone',
          'Leads.document',
        ])
        .where('id', '=', leadId)
        .executeTakeFirst(),
      context.productsDb
        .selectFrom('Offers')
        .innerJoin('Products', 'Products.id', 'Offers.productId')
        .select([
          'Offers.id',
          'Offers.ownerId',
          'Products.projectId',
          'Offers.name',
          'Offers.originalPrice',
          'Offers.newPrice',
          'Offers.type',
          'Offers.productId',
        ])
        .where('Offers.id', '=', offerId)
        .executeTakeFirst(),
    ])

    if (!lead) {
      context.log.info(`No lead was found with the id: ${leadId}`)
      return false
    }

    if (!offer) {
      context.log.info(`No offer was found with the id: ${offerId}`)
      return false
    }

    context.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId,
        trigger: 'ABANDONED_CART',
        body: {
          leadId,
          leadName: lead.name,
          leadEmail: lead.email,
          leadDocument: lead.document,
          leadCity: lead.city,
          leadTelephone: lead.telephone,
          leadWhatsappNumber: lead.whatsappNumber,
          offerId,
          ownerId,
          offerName: offer.name,
          offerPrice: offer.newPrice || offer.originalPrice,
          offerType: offer.type,
          projectId: projectIdDb,
          productId: offer.productId,
          abandonedDate: new Date().toISOString(),
        },
      },
      {
        attempts: 1,
      },
    )

    return true
  }

  return await handleCartAbandonmentEvent()
}
