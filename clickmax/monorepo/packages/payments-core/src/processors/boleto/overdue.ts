import { format, parseISO } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'
import type { ProcessorContext } from '../../queue/context.js'
import type { OverdueBoletoSchema } from '../../queue/models.js'
import { Env } from '../../util/environment.js'
import { formatAddress } from '../../util/formatAddress.js'

export async function processOverdueBoleto(data: OverdueBoletoSchema, context: ProcessorContext) {
  async function getTransactionInfo(transactionId: string) {
    return await context.paymentsDb
      .selectFrom('Transactions')
      .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
      .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .select(['Transactions.status', 'Transactions.details', 'Buyers.email as buyerEmail'])
      .where('Transactions.type', '=', 'boleto')
      .where('Transactions.id', '=', transactionId)
      .executeTakeFirstOrThrow()
  }

  async function handleOverdueBoletoEvent() {
    const { transactionId, ownerId, projectId, offerId, buyerId, expirationDate } =
      data.data.eventData
    const { status, details, buyerEmail } = await getTransactionInfo(transactionId)
    const leadId =
      data.data.eventData.leadId ??
      (
        await context.paymentsServices.leads.getOrCreateLead(
          {
            ownerId,
            email: buyerEmail,
            projectId,
            buyerId,
          },
          context.log,
        )
      ).id

    if (status === 'paid') {
      context.log.info(`Boleto of transaction "${transactionId}" is already paid`)
      return false
    }

    // Dispatching 'overdue_boleto' event
    await context.dispatcher.dispatch(
      'overdue.boleto.v1',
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

    const [buyer, offer] = await Promise.all([
      context.paymentsDb
        .selectFrom('Buyers')
        .select(['name', 'email', 'telephone', 'document', 'address'])
        .where('id', '=', buyerId)
        .executeTakeFirstOrThrow(),
      context.productsDb
        .selectFrom('Offers')
        .select(['id', 'name', 'newPrice', 'originalPrice', 'type', 'productId'])
        .where('id', '=', offerId)
        .executeTakeFirstOrThrow(),
    ])

    const formattedExpirationDate = format(
      toZonedTime(parseISO(expirationDate), 'UTC'),
      'dd/MM/yyyy',
    )

    void context.dispatcher.dispatch(
      'hermes.send.template.email.v1',
      {
        to: buyerEmail,
        template: {
          alias: 'cm-checkout-overdue-boleto',
          model: {
            productName: offer.name,
            linkCheckout: details!.linkCheckout || '',
            email: buyerEmail,
            expirationDate: formattedExpirationDate,
            helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
          },
        },
      },
      { logger: context.log, mode: 'realtime' },
    )

    context.queues.webhook.add(
      'outgoingIngest',
      {
        ownerId,
        trigger: 'PIX_OR_BOLETO_EXPIRED_OR_OVERDUE',
        body: {
          buyerId,
          leadId,
          offerId: offer.id,
          offerName: offer.name,
          offerPrice: offer.newPrice || offer.originalPrice,
          offerType: offer.type,
          buyerEmail: buyer.email,
          buyerName: buyer.name,
          buyerDocument: buyer.document,
          buyerTelephone:
            `${buyer.telephone.countryCode}${buyer.telephone.areaCode}${buyer.telephone.number}`.replace(
              /\D/gm,
              '',
            ),
          city: buyer.address.city,
          state: buyer.address.state,
          country: buyer.address.country,
          address: formatAddress(buyer.address),
          ownerId,
          projectId,
          productId: offer.productId,
          expiredDate: new Date().toISOString(),
        },
      },
      {
        attempts: 1,
      },
    )

    return true
  }

  return await handleOverdueBoletoEvent()
}
