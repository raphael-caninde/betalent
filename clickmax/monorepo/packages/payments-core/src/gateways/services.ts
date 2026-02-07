import type { AffiliatesKyselyDb, AffiliationSchema } from '@clickmax/models/affiliates'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { OfferSchema, ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { Static } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import type { CreateOrUpdateBuyer, OneClickBuyPayload } from '../buyers/models.js'
import type { BuyerService } from '../buyers/services.js'
import type { CardService } from '../cards/services.js'
import type { CheckoutDebt, CheckoutOffer, CheckoutOfferBody } from '../checkout/models.js'
import type { CheckoutService } from '../checkout/services.js'
import type { SubscriptionService } from '../subscription/services.js'
import type { TrackingService } from '../trackings/services.js'
import type { TransactionService } from '../transactions/services.js'
import type { GatewayProvider } from './providers/base.js'

export class GatewayService {
  constructor(
    private db: PaymentsKyselyDb,
    private productsDb: ProductsKyselyDb,
    private affiliatesDb: AffiliatesKyselyDb,
    private logger: FastifyBaseLogger,
    private buyerService: BuyerService,
    private cardService: CardService,
    private transactionService: TransactionService,
    private checkoutService: CheckoutService,
    private subscriptionService: SubscriptionService,
    private trackingService: TrackingService,
  ) {}

  async getGateway(name: string, externalId?: string) {
    const gateway = this.db
      .selectFrom('Gateways')
      .selectAll()
      .where('name', '=', name)
      .$if(!!externalId, (qb) => qb.where('externalId', '=', externalId!))
      .where('isActive', '=', true)
      .executeTakeFirstOrThrow()

    return gateway
  }

  // Check if the offer is a exclusive plan and if the user have a plan that belongs to the same product
  async checkExclusiveOffer(
    offer: { productId: string; additionalInfo?: Record<string, unknown> },
    buyerId: string,
  ) {
    if (
      offer.additionalInfo?.plan &&
      (offer.additionalInfo.plan as { onlyUpgrade: boolean }).onlyUpgrade
    ) {
      const offers = await this.productsDb
        .selectFrom('Offers')
        .select('Offers.id')
        .innerJoin('Products', 'Products.id', 'Offers.productId')
        .where('Products.id', '=', offer.productId)
        .execute()

      const transaction = await this.db
        .selectFrom('Transactions')
        .select('Transactions.id')
        .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
        .where('GatewayBuyers.buyerId', '=', buyerId)
        .where('Transactions.status', '=', 'paid')
        .where(
          'Transactions.offerId',
          'in',
          offers.map((o) => o.id),
        )
        .executeTakeFirst()

      if (!transaction) {
        throw httpErrors.badRequest('User does not have access to this plan')
      }
    }
  }

  getGatewaysStream() {
    const gateways = this.db
      .selectFrom('Gateways')
      .selectAll()
      .where('isActive', '=', true)
      .stream()

    return gateways
  }

  async processTransaction(
    provider: GatewayProvider,
    body: CheckoutOffer,
    offer: CheckoutOfferBody,
    oneClickBuy:
      | ({
          gatewayBuyerId: string
          buyerExternalId: string
          cardExternalId: string | null
          buyerEmail: string
        } & OneClickBuyPayload)
      | undefined,
    orderBumps: Array<{
      id: string
      originalPrice: number
      newPrice: number | null
    }>,
    cmCookie: Array<string>,
    leadId?: string,
  ) {
    const { buyerId, gatewayBuyerId, buyerExternalId } = body.buyer
      ? await this.buyerService.createOrUpdateBuyer(provider, {
          leadId: leadId || null,
          ...body.buyer,
          visitors: cmCookie,
          buyerId: body.type === 'credit' ? body.cards?.[provider.name]?.customerId : undefined,
        })
      : {
          buyerId: oneClickBuy!.buyerId,
          gatewayBuyerId: oneClickBuy!.gatewayBuyerId,
          buyerExternalId: oneClickBuy!.buyerExternalId,
        }

    let card:
      | {
          externalId: string
          cardId: string
        }
      | undefined

    if (body.type === 'credit') {
      if (body.cards) {
        card = await this.cardService.createCard(gatewayBuyerId, body.cards[provider.name]!)
      } else {
        card = {
          externalId: oneClickBuy?.cardExternalId!,
          cardId: oneClickBuy?.cardId!,
        }
      }
    }

    await this.checkExclusiveOffer(offer, buyerId)

    if (offer.isRecurrent && !card?.externalId) {
      throw httpErrors.badRequest('Recurrence only allowed with card')
    }

    const offerIds = [offer.id, ...orderBumps.map((ob) => ob.id)]

    const affiliateId = body.affiliateHash
      ? await this.affiliatesDb
          .selectFrom('Affiliations')
          .select('affiliateId')
          .where('offerId', '=', offer.id)
          .where('hash', '=', body.affiliateHash)
          .where('status', '=', 'active')
          .executeTakeFirst()
          .then((a) => a?.affiliateId || null)
      : null

    const [coproductions, affiliationsPayload] = await Promise.all([
      this.productsDb
        .selectFrom('Coproductions')
        .innerJoin('Offers', 'Offers.id', 'Coproductions.offerId')
        .select([
          'Coproductions.ownerId',
          'Coproductions.commission',
          'Coproductions.offerId',
          'Offers.newPrice',
          'Offers.originalPrice',
        ])
        .where('offerId', 'in', offerIds)
        .where('Coproductions.status', '=', 'active')
        .execute(),
      affiliateId
        ? this.affiliatesDb
            .selectFrom('Affiliations')
            .select([
              'Affiliations.commission',
              'Affiliations.affiliateId',
              'Affiliations.offerId',
              'Affiliations.hash',
            ])
            .where('affiliateId', '=', affiliateId)
            .where('status', '=', 'active')
            .where('offerId', 'in', offerIds)
            .where('isSuspended', '=', false)
            .execute()
        : [],
    ])

    const affiliations: {
      commission: Static<typeof AffiliationSchema.properties.commission>
      affiliateId: Static<typeof AffiliationSchema.properties.affiliateId>
      offerId: Static<typeof AffiliationSchema.properties.offerId>
      hash: Static<typeof AffiliationSchema.properties.hash>
      newPrice: Static<typeof OfferSchema.properties.newPrice>
      originalPrice: Static<typeof OfferSchema.properties.originalPrice>
    }[] = []
    if (affiliationsPayload.length) {
      for (const affiliationPayload of affiliationsPayload) {
        const prices = await this.productsDb
          .selectFrom('Offers')
          .select(['newPrice', 'originalPrice'])
          .where('id', '=', affiliationPayload.offerId)
          .executeTakeFirst()

        affiliations.push({
          ...affiliationPayload,
          newPrice: prices?.newPrice || 0,
          originalPrice: prices?.originalPrice || 0,
        })
      }
    }

    const { id: trackingId } = await this.trackingService.createTracking({
      utmSource: body.utmSource,
      utmMedium: body.utmMedium,
      utmCampaign: body.utmCampaign,
      utmTerm: body.utmTerm,
      utmContent: body.utmContent,
      affiliationHash: body.affiliateHash,
      pageId: body.pageId || undefined,
    })

    if (offer.isRecurrent) {
      const subscription = await this.subscriptionService.createSubscription(
        provider,
        {
          ...offer.paymentMethods.recurrence!,
          amount: offer.newPrice || offer.originalPrice,
          setupAmount: 1,
          sellerId: offer.ownerId,
          offerId: offer.id,
        },
        offer,
        {
          cardId: card?.cardId!,
          cardExternalId: card?.externalId!,
          customerExternalId: buyerExternalId,
          gatewayBuyerId,
          gatewayId: provider.id,
          trackingId,
        },
        coproductions,
        affiliations[0],
      )

      return { ...subscription, buyerId, cardId: card?.cardId }
    }

    await this.transactionService.validateTransactionConfigs(offer.paymentMethods, body)

    const amount =
      (offer.newPrice || offer.originalPrice) +
      orderBumps.reduce((acc, bump) => acc + (bump.newPrice || bump.originalPrice), 0)

    const transaction = await this.transactionService.createTransaction(
      provider,
      {
        offerId: offer.id,
        gatewayBuyerId,
        buyerExternalId,
        amount:
          body.type === 'credit'
            ? this.checkoutService.calculateMonthlyInterest(amount, body.installments) *
              body.installments
            : amount,
        sellerId: offer.ownerId,
        gatewayId: provider.id,
        orderBumpIds: orderBumps.map((orderBump) => orderBump.id),
        trackingId,
        ...(body.type === 'credit'
          ? {
              type: body.type,
              cardId: card?.cardId!,
              cardExternalId: card?.externalId!,
              installments: body.installments,
            }
          : { type: body.type }),
        linkCheckout: body.linkCheckout,
      },
      coproductions,
      affiliations,
    )

    return { ...transaction, buyerId, cardId: card?.cardId }
  }

  async getBalance(provider: GatewayProvider, sellerId: string) {
    try {
      const gatewaySeller = await this.db
        .selectFrom('GatewaySellers')
        .innerJoin('Transactions', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
        .innerJoin('GatewayBuyers', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
        .innerJoin('Buyers', 'Buyers.id', 'GatewayBuyers.buyerId')
        .select(['GatewaySellers.externalId'])
        .where('GatewaySellers.sellerId', '=', sellerId)
        .where('GatewaySellers.gatewayId', '=', provider.id)
        .where('GatewaySellers.deletedAt', 'is', null)
        .executeTakeFirstOrThrow()

      return await provider.getBalance({ sellerId: gatewaySeller.externalId })
    } catch (_error) {
      return { availableBalance: 0, pendingBalance: 0 }
    }
  }

  async processTransactionDebt(
    provider: GatewayProvider,
    buyer: CreateOrUpdateBuyer,
    amount: number,
    body: CheckoutDebt,
    offer: { id: string; ownerId: string },
    subscriptionId: string | null,
    transactionsIds: string[],
    affiliateHash?: string | null,
  ) {
    const { buyerId, gatewayBuyerId, buyerExternalId } =
      await this.buyerService.createOrUpdateBuyer(provider, {
        ...buyer,
        buyerId: body.type === 'credit' ? body?.cards?.[provider.name]?.customerId : undefined,
      })

    let card:
      | {
          externalId: string
          cardId: string
        }
      | undefined

    if (body.type === 'credit' && body.cards) {
      card = await this.cardService.createCard(gatewayBuyerId, body.cards[provider.name]!)
    }

    const affiliateId = affiliateHash
      ? await this.affiliatesDb
          .selectFrom('Affiliations')
          .select('affiliateId')
          .where('offerId', '=', offer.id)
          .where('hash', '=', affiliateHash)
          .where('status', '=', 'active')
          .executeTakeFirst()
          .then((a) => a?.affiliateId || null)
      : null

    const affiliationsPayload = affiliateId
      ? await this.affiliatesDb
          .selectFrom('Affiliations')
          .select([
            'Affiliations.commission',
            'Affiliations.affiliateId',
            'Affiliations.offerId',
            'Affiliations.hash',
          ])
          .where('affiliateId', '=', affiliateId)
          .where('status', '=', 'active')
          .where('offerId', '=', offer.id)
          .where('isSuspended', '=', false)
          .execute()
      : []

    const affiliations: {
      commission: Static<typeof AffiliationSchema.properties.commission>
      affiliateId: Static<typeof AffiliationSchema.properties.affiliateId>
      offerId: Static<typeof AffiliationSchema.properties.offerId>
      hash: Static<typeof AffiliationSchema.properties.hash>
      newPrice: Static<typeof OfferSchema.properties.newPrice>
      originalPrice: Static<typeof OfferSchema.properties.originalPrice>
    }[] = []

    if (affiliationsPayload.length) {
      for (const affiliationPayload of affiliationsPayload) {
        const prices = await this.productsDb
          .selectFrom('Offers')
          .select(['newPrice', 'originalPrice'])
          .where('id', '=', affiliationPayload.offerId)
          .executeTakeFirst()

        affiliations.push({
          ...affiliationPayload,
          newPrice: prices?.newPrice || 0,
          originalPrice: prices?.originalPrice || 0,
        })
      }
    }

    this.logger.error(
      {
        provider,
        body: {
          offerId: offer.id,
          gatewayBuyerId,
          buyerExternalId,
          amount:
            body.type === 'credit'
              ? this.checkoutService.calculateMonthlyInterest(amount, body.installments) *
                body.installments
              : amount,
          sellerId: offer.ownerId,
          gatewayId: provider.id,
          orderBumpIds: [],
          ...(body.type === 'credit'
            ? {
                type: body.type,
                cardId: card?.cardId!,
                cardExternalId: card?.externalId!,
                installments: body.installments,
              }
            : { type: body.type }),
        },
        coproductions: [],
        affiliations,
        debtOffer: {
          offerId: offer.id,
          originalPrice: amount,
          newPrice: 0,
        },
      },
      'Processing transaction debt',
    )

    const transaction = await this.transactionService.createTransaction(
      provider,
      {
        offerId: offer.id,
        gatewayBuyerId,
        buyerExternalId,
        amount:
          body.type === 'credit'
            ? this.checkoutService.calculateMonthlyInterest(amount, body.installments) *
              body.installments
            : amount,
        sellerId: offer.ownerId,
        gatewayId: provider.id,
        orderBumpIds: [],
        ...(body.type === 'credit'
          ? {
              type: body.type,
              cardId: card?.cardId!,
              cardExternalId: card?.externalId!,
              installments: body.installments,
            }
          : { type: body.type }),
      },
      [],
      affiliations,
      {
        offerId: offer.id,
        originalPrice: amount,
        newPrice: null,
      },
    )

    await this.db
      .updateTable('Transactions')
      .set({ transactionsIds, subscriptionId })
      .where('id', '=', transaction.id)
      .execute()

    return { ...transaction, buyerId, cardId: card?.cardId }
  }
}
