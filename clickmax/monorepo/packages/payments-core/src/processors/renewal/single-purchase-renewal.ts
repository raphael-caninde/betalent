import { addMonths, isBefore } from 'date-fns'
import { getGatewayProvider } from '../../gateways/providers/factory.js'
import type { ProcessorContext } from '../../queue/context.js'
import type { SinglePurchaseRenewalSchema } from '../../queue/models.js'
import { Env } from '../../util/environment.js'

export async function processSinglePurchaseRenewal(
  _data: SinglePurchaseRenewalSchema | null,
  context: ProcessorContext,
) {
  const { log, paymentsDb, productsDb } = context

  log.info('Starting single purchase renewal job')

  const offers = await productsDb
    .selectFrom('Offers')
    .select([
      'id',
      'name',
      'ownerId',
      'paymentMethods',
      'additionalInfo',
      'productId',
      'status',
      'isRecurrent',
    ])
    .where('ownerId', '=', Env.CLICKMAX_OWNER_ID)
    .where('isRecurrent', '=', false)
    .where((eb) => eb.ref('additionalInfo', '->>').key('renewalTime'), '>', 0)
    .execute()
  const offerMap = new Map(offers.map((o) => [o.id, o]))
  const offerIds = offers.map((o) => o.id)

  const transactions = await paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
    .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
    .leftJoin('GatewayBuyerCards', 'GatewayBuyerCards.id', 'Transactions.gatewayBuyerCardId')
    .innerJoin('Gateways', 'Gateways.id', 'gatewayId')
    .select([
      'Transactions.id',
      'Transactions.amount',
      'Transactions.createdAt',
      'Transactions.type',
      'Transactions.gatewayBuyerId',
      'Transactions.offerId',
      'GatewayBuyers.externalId as gatewayBuyerExternalId',
      'GatewayBuyers.buyerId',
      'Buyers.email as buyerEmail',
      'Buyers.name as buyerName',
      'GatewayBuyerCards.id as cardId',
      'GatewayBuyerCards.externalId as cardExternalId',
      'GatewayBuyerCards.brand as cardBrand',
    ])
    .where('Transactions.status', '=', 'paid')
    .where('Gateways.name', '=', 'iopay')
    .where('Transactions.offerId', 'in', offerIds)
    .execute()

  if (transactions.length === 0) {
    log.info('No transactions found for renewal')
    return true
  }

  const productIds = [...new Set(offers.map((o) => o.productId).filter(Boolean))]
  let productMap = new Map<string, { projectId: string }>()
  if (productIds.length) {
    const products = await productsDb
      .selectFrom('Products')
      .select(['id', 'projectId'])
      .where('id', 'in', productIds)
      .execute()
    productMap = new Map(products.map((p) => [p.id, p]))
  }

  log.info(
    `Found ${transactions.length} transactions and ${offers.length} offers with renewal configuration`,
  )

  for (const transaction of transactions) {
    const offer = offerMap.get(transaction.offerId)
    if (!offer) continue
    const additionalInfo = offer.additionalInfo as Record<string, any>
    const renewalTime = additionalInfo.renewalTime as number
    const purchaseDate = transaction.createdAt ? new Date(transaction.createdAt) : new Date()
    const renewalDate = addMonths(purchaseDate, renewalTime)
    const projectId = offer.productId ? productMap.get(offer.productId)?.projectId : undefined

    try {
      if (isBefore(renewalDate, new Date())) {
        log.info(`Transaction ${transaction.id} requires renewal`)

        const affiliateInfo = await getAffiliateInfoForTransaction(transaction, context)

        if (transaction.type === 'credit' && transaction.cardId) {
          await processCardRenewal(
            {
              id: transaction.id,
              amount: transaction.amount,
              gatewayBuyerId: transaction.gatewayBuyerId,
              gatewayBuyerExternalId: transaction.gatewayBuyerExternalId,
              offerId: transaction.offerId,
              buyerId: transaction.buyerId,
              buyerEmail: transaction.buyerEmail,
              buyerName: transaction.buyerName,
              cardId: transaction.cardId || undefined,
              cardExternalId: transaction.cardExternalId || undefined,
            },
            offer,
            context,
            affiliateInfo?.affiliation.affiliateId
              ? {
                  affiliateHash: affiliateInfo.affiliateHash,
                  affiliation: {
                    commission: affiliateInfo.affiliation.commission,
                    affiliateId: affiliateInfo.affiliation.affiliateId,
                  },
                }
              : null,
          )
        } else if (transaction.type === 'pix' || transaction.type === 'boleto') {
          await processManualRenewal(
            {
              id: transaction.id,
              amount: transaction.amount,
              type: transaction.type as 'pix' | 'boleto',
              offerId: transaction.offerId,
              buyerEmail: transaction.buyerEmail,
              buyerName: transaction.buyerName,
            },
            offer,
            context,
            affiliateInfo,
          )
        }
        await recordRenewal(transaction, offer, projectId, context)
      }
    } catch (error) {
      log.error(error, `Error processing renewal for transaction ${transaction.id}:`)
    }
  }

  return true
}

async function processCardRenewal(
  transaction: {
    id: string
    amount: number
    gatewayBuyerId: string
    gatewayBuyerExternalId: string
    offerId: string
    buyerId: string
    buyerEmail: string
    buyerName: string
    cardId?: string
    cardExternalId?: string
    installments?: number
  },
  offer: {
    id: string
    name: string
    ownerId: string
    productId?: string
  },
  context: ProcessorContext,
  affiliateInfo?: {
    affiliateHash: string
    affiliation: { commission: number; affiliateId: string }
  } | null,
) {
  const { log, paymentsDb, paymentsServices } = context

  log.info(`Processing automatic renewal for transaction ${transaction.id}`)

  try {
    const gateway = await paymentsServices.gateway.getGateway('iopay')
    const provider = await getGatewayProvider(gateway)

    const gatewaySeller = await paymentsDb
      .selectFrom('GatewaySellers')
      .select(['id', 'externalId'])
      .where('sellerId', '=', Env.CLICKMAX_OWNER_ID)
      .where('gatewayId', '=', gateway.id)
      .where('GatewaySellers.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    const installments = transaction.installments || 1

    let amount = transaction.amount
    if (installments > 1) {
      amount = context.paymentsServices.checkout.calculateTotalNetValue(
        transaction.amount / installments,
        installments,
      )
    }

    const splitRules = await context.paymentsServices.split.generateTransactionSplitRules(
      [{ offerId: transaction.offerId, newPrice: null, originalPrice: amount }],
      gatewaySeller.externalId,
      [],
      affiliateInfo
        ? {
            sellerExternalId: affiliateInfo.affiliation.affiliateId,
            gatewaySellerId: '',
            offers: [
              {
                offerId: transaction.offerId,
                commission: affiliateInfo.affiliation.commission,
                newPrice: null,
                originalPrice: amount,
              },
            ],
          }
        : undefined,
      amount,
    )

    const renewalTransaction = await provider.makeTransaction({
      customerId: transaction.gatewayBuyerExternalId,
      sellerId: Env.CLICKMAX_IOPAY_SELLER_ID,
      amount,
      currency: 'BRL',
      type: 'credit',
      installments: installments,
      cardId: transaction.cardExternalId!,
      splitRules,
    })

    if (renewalTransaction.status === 'paid' || renewalTransaction.status === 'pending') {
      const newTransaction = await paymentsDb
        .insertInto('Transactions')
        .values({
          offerId: transaction.offerId,
          externalId: renewalTransaction.id,
          type: 'credit',
          amount,
          status: renewalTransaction.status,
          gatewaySellerId: gatewaySeller.id,
          gatewayBuyerId: transaction.gatewayBuyerId,
          installments,
          gatewayBuyerCardId: transaction.cardId,
          details: affiliateInfo
            ? {
                affiliateHash: affiliateInfo.affiliateHash,
                isRenewal: true,
                originalTransactionId: transaction.id,
              }
            : { isRenewal: true, originalTransactionId: transaction.id },
          orderBumpIds: [],
        })
        .returning(['id'])
        .executeTakeFirstOrThrow()

      await paymentsDb
        .insertInto('TransactionHistories')
        .values({
          transactionId: newTransaction.id,
          status: renewalTransaction.status,
        })
        .execute()

      log.info(
        `Created renewal transaction ${newTransaction.id} with status ${renewalTransaction.status}`,
      )

      if (renewalTransaction.status === 'paid') {
        void context.dispatcher.dispatch(
          'hermes.send.template.email.v1',
          {
            to: transaction.buyerEmail,
            template: {
              alias: 'cm-checkout-renewal-credit-notification',
              model: {
                customerName: transaction.buyerName,
                productName: offer.name,
                email: transaction.buyerEmail,
                helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
              },
            },
          },
          { logger: log, mode: 'realtime' },
        )

        if (offer.productId) {
          const lead = await paymentsServices.leads.getOrCreateLead(
            {
              ownerId: offer.ownerId,
              email: transaction.buyerEmail,
              buyerId: transaction.buyerId,
              projectId: offer.productId,
            },
            log,
          )

          await context.dispatcher.dispatch(
            'checkout.transaction.paid.v1',
            {
              buyerEmail: transaction.buyerEmail,
              buyerId: transaction.buyerId,
              buyerName: transaction.buyerName,
              offerId: offer.id,
              ownerId: offer.ownerId,
              projectId: offer.productId,
              transactionId: newTransaction.id,
              type: 'credit',
              leadId: lead.id,
            },
            { logger: context.log, mode: 'realtime' },
          )
        }
      }

      return newTransaction.id
    }

    log.error(
      { transactionId: transaction.id, status: renewalTransaction.status },
      'Renewal payment failed for transaction',
    )

    throw new Error(`Payment failed with status: ${renewalTransaction.status}`)
  } catch (error: any) {
    error.transactionId = transaction.id
    log.error(error, 'Error during card renewal for transaction')
    throw error
  }
}

async function processManualRenewal(
  transaction: {
    id: string
    amount: number
    type: 'pix' | 'boleto'
    offerId: string
    buyerEmail: string
    buyerName: string
  },
  offer: {
    id: string
    name: string
    productId?: string
  },
  context: ProcessorContext,
  affiliateInfo?: { affiliateHash: string } | null,
) {
  const { log, productsDb } = context

  log.info(`Sending renewal notification for manual payment method transaction ${transaction.id}`)

  try {
    const offerDetails = await productsDb
      .selectFrom('Offers')
      .select(['hash'])
      .where('id', '=', transaction.offerId)
      .executeTakeFirst()

    const offerHash = offerDetails?.hash || ''
    let renewalLink = ''

    if (offerHash) {
      const paymentsBaseUrl = process.env.VITE_PAYMENTS_BASE_URL
      renewalLink = `${paymentsBaseUrl}/${offerHash}`

      if (affiliateInfo?.affiliateHash) {
        renewalLink = `${renewalLink}?a=${affiliateInfo.affiliateHash}`
      }
    }

    void context.dispatcher.dispatch(
      'hermes.send.template.email.v1',
      {
        to: transaction.buyerEmail,
        template: {
          alias: 'cm-checkout-renewal-notification',
          model: {
            customerName: transaction.buyerName,
            productName: offer.name,
            renewalLink: renewalLink,
            email: transaction.buyerEmail,
            helpCenter: Env.CLICKMAX_HELP_CENTER_URL,
          },
        },
      },
      {
        logger: log,
        mode: 'realtime',
      },
    )

    log.info({ transactionId: transaction.id }, 'Renewal notification queued for transaction')
  } catch (error: any) {
    error.transactionId = transaction.id
    log.error(error, `Error sending renewal notification for transaction`)
  }
}

async function recordRenewal(
  transaction: {
    id: string
    buyerId: string
    buyerEmail: string
    offerId: string
  },
  offer: {
    id: string
    ownerId: string
    name: string
    productId?: string
  },
  projectId: string | undefined,
  context: ProcessorContext,
) {
  const { log, paymentsDb, paymentsServices } = context

  try {
    await paymentsDb
      .insertInto('TransactionHistories')
      .values({
        status: 'renewal_processed',
        transactionId: transaction.id,
        payload: {
          name: 'renewal_processed',
        },
      })
      .execute()

    log.info(`Recorded renewal processing for transaction ${transaction.id}`)

    let leadId: string | undefined
    if (projectId) {
      try {
        const lead = await paymentsServices.leads.getOrCreateLead(
          {
            ownerId: offer.ownerId,
            email: transaction.buyerEmail,
            buyerId: transaction.buyerId,
            projectId,
          },
          log,
        )
        leadId = lead.id
      } catch (error) {
        log.error(error, 'Error getting/creating lead for renewal')
      }
    }

    if (projectId && leadId) {
      try {
        await context.dispatcher.dispatch(
          'checkout.transaction.paid.v1',
          {
            buyerId: transaction.buyerId,
            leadId,
            offerId: offer.id,
            ownerId: offer.ownerId,
            projectId,
            transactionId: transaction.id,
          },
          { logger: context.log, mode: 'realtime' },
        )
        log.info(`Dispatched renewal event for transaction ${transaction.id}`)
      } catch (error) {
        log.error(error, 'Error dispatching renewal event')
      }
    }
  } catch (error: any) {
    error.transactionId = transaction.id
    log.error(error, 'Error recording renewal for transaction')
  }
}

async function getAffiliateInfoForTransaction(
  transaction: { trackingId?: string; offerId: string },
  context: ProcessorContext,
) {
  const trackingId = transaction.trackingId || null
  if (!trackingId) return null

  const tracking = await context.paymentsDb
    .selectFrom('Trackings')
    .select(['affiliationHash'])
    .where('id', '=', trackingId)
    .executeTakeFirst()
  const affiliateHash = tracking?.affiliationHash
  if (!affiliateHash) return null

  if (!context.affiliatesDb) return null
  const affiliation = await context.affiliatesDb
    .selectFrom('Affiliations')
    .select(['commission', 'affiliateId', 'offerId', 'hash'])
    .where('hash', '=', affiliateHash)
    .where('status', '=', 'active')
    .where('offerId', '=', transaction.offerId)
    .where('isSuspended', '=', false)
    .executeTakeFirst()
  if (!affiliation) return null
  return { affiliateHash, affiliation }
}
