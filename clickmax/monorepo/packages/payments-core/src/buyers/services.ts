import type { PaymentsDb, PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { StorageS3 } from '@clickmax/storage'
import { httpErrors } from '@fastify/sensible'
import { addDays, addMonths } from 'date-fns'
import type { Redis } from 'ioredis'
import type { Transaction } from 'kysely'
import type { GetCheckoutResponse } from '../checkout/models.js'
import type { GatewayProvider } from '../gateways/providers/base.js'
import type { SubscriptionService } from '../subscription/services.js'
import type { TransactionService } from '../transactions/services.js'
import { Env } from '../util/environment.js'
import type { CreateOrUpdateBuyer, GetBuyerPurchases, OneClickBuyPayload } from './models.js'

export const ADDITIONAL_EXPIRES_IN_MS = 1000 * 60 * 5

export class BuyerService {
  transactionsService!: TransactionService
  subscriptionService!: SubscriptionService

  constructor(
    private db: PaymentsKyselyDb,
    private redis: Redis,
    private productsDb: ProductsKyselyDb,
    private s3: StorageS3,
  ) {}

  async storeBuyer(
    dto: CreateOrUpdateBuyer,
    dbOrTrx: PaymentsKyselyDb | Transaction<PaymentsDb> = this.db,
  ) {
    let buyer = await dbOrTrx
      .selectFrom('Buyers')
      .select(['id', 'visitors'])
      .where('email', '=', dto.email)
      .executeTakeFirst()

    if (!buyer) {
      buyer = await dbOrTrx
        .insertInto('Buyers')
        .values({
          name: dto.name,
          email: dto.email,
          document: dto.document,
          telephone: dto.telephone,
          address: dto.address,
          leadId: dto.leadId,
          visitors: dto.visitors,
        })
        .returning(['id', 'visitors'])
        .executeTakeFirstOrThrow()
    } else {
      const visitorsSet = new Set([...(buyer.visitors || []), ...dto.visitors])
      const visitors = Array.from(visitorsSet)
      buyer = await dbOrTrx
        .updateTable('Buyers')
        .where('email', '=', dto.email)
        .set({
          name: dto.name,
          document: dto.document,
          telephone: dto.telephone,
          address: dto.address,
          leadId: dto.leadId,
          visitors,
        })
        .returning(['id', 'visitors'])
        .executeTakeFirstOrThrow()
    }

    return buyer
  }

  async storeGatewayBuyer(
    provider: GatewayProvider,
    dto: CreateOrUpdateBuyer,
    buyer: Awaited<ReturnType<typeof this.storeBuyer>>,
    firstName: string,
    lastName: string,
    dbOrTrx: PaymentsKyselyDb | Transaction<PaymentsDb> = this.db,
  ) {
    const gatewayBuyer = await dbOrTrx
      .selectFrom('GatewayBuyers')
      .select(['id', 'externalId'])
      .where('buyerId', '=', buyer.id)
      .where('gatewayId', '=', provider.id)
      .executeTakeFirst()

    let gatewayBuyerId: string
    let buyerExternalId: string

    if (!gatewayBuyer) {
      if (dto.buyerId) {
        buyerExternalId = dto.buyerId
        const newGatewayBuyer = await dbOrTrx
          .insertInto('GatewayBuyers')
          .values({
            externalId: buyerExternalId,
            buyerId: buyer.id,
            gatewayId: provider.id,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow()

        gatewayBuyerId = newGatewayBuyer.id
      } else {
        buyerExternalId = await provider.createCustomer({
          firstName,
          lastName,
          email: dto.email,
          document: dto.document,
          address: dto.address,
          phone: dto.telephone,
        })

        const newGatewayBuyer = await dbOrTrx
          .insertInto('GatewayBuyers')
          .values({
            externalId: buyerExternalId,
            buyerId: buyer.id,
            gatewayId: provider.id,
          })
          .returning(['id'])
          .executeTakeFirstOrThrow()

        gatewayBuyerId = newGatewayBuyer.id
      }
    } else {
      gatewayBuyerId = gatewayBuyer.id
      buyerExternalId = gatewayBuyer.externalId

      if (dto.buyerId && buyerExternalId !== dto.buyerId) {
        buyerExternalId = dto.buyerId
        await dbOrTrx
          .updateTable('GatewayBuyers')
          .set({ externalId: buyerExternalId })
          .where('id', '=', gatewayBuyer.id)
          .execute()
      } else {
        await provider.updateCustomer({
          id: buyerExternalId,
          firstName,
          lastName,
          email: dto.email,
          address: dto.address,
          phone: dto.telephone,
        })
      }
    }

    return { gatewayBuyerId, buyerExternalId }
  }

  async createOrUpdateBuyer(provider: GatewayProvider, dto: CreateOrUpdateBuyer) {
    return await this.db.transaction().execute(async (trx) => {
      const [firstName, lastName] = dto.name.split(/(?<=^\S+)\s/)

      if (!firstName || !lastName) {
        throw httpErrors.badRequest('Invalid name')
      }

      const buyer = await this.storeBuyer(dto, trx)
      const gatewayBuyer = await this.storeGatewayBuyer(
        provider,
        dto,
        buyer,
        firstName,
        lastName,
        trx,
      )

      return { buyerId: buyer.id, ...gatewayBuyer }
    })
  }

  async updateBuyerEmailByUserId(id: string, email: string) {
    await this.db
      .updateTable('Buyers')
      .set({
        updatedAt: new Date(),
        email,
      })
      .where('id', '=', id)
      .executeTakeFirstOrThrow()
  }

  async getBuyerAndCard(buyerId: string, cardId?: string) {
    const data = await this.db
      .selectFrom('Buyers')
      .innerJoin('GatewayBuyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .$if(!!cardId, (query) =>
        query
          .leftJoin('GatewayBuyerCards', (join) =>
            join
              .onRef('GatewayBuyers.id', '=', 'GatewayBuyerCards.gatewayBuyerId')
              .on('GatewayBuyerCards.id', '=', cardId!),
          )
          .select(['GatewayBuyerCards.brand', 'GatewayBuyerCards.lastDigits']),
      )
      .select([
        'Buyers.name',
        'Buyers.email',
        'Buyers.document',
        'Buyers.telephone',
        'Buyers.address',
      ])
      .where('Buyers.id', '=', buyerId)
      .executeTakeFirstOrThrow()

    let returnData: GetCheckoutResponse['oneClickBuy']

    if (!cardId) {
      returnData = {
        ...data,
        card: undefined,
      }
    } else {
      const { brand, lastDigits, ...buyerData } = data
      returnData = {
        ...buyerData,
        card:
          brand && lastDigits
            ? {
                brand,
                lastDigits,
              }
            : undefined,
      }
    }

    return returnData
  }

  async getBuyerAndCardExternalIds(gatewayId: string, buyerId: string, cardId?: string) {
    const data = await this.db
      .selectFrom('Buyers')
      .innerJoin('GatewayBuyers', 'Buyers.id', 'GatewayBuyers.buyerId')
      .$if(!!cardId, (query) =>
        query
          .leftJoin('GatewayBuyerCards', (join) =>
            join
              .onRef('GatewayBuyers.id', '=', 'GatewayBuyerCards.gatewayBuyerId')
              .on('GatewayBuyerCards.id', '=', cardId!),
          )
          .select(['GatewayBuyerCards.externalId as cardExternalId']),
      )
      .select([
        'GatewayBuyers.externalId as buyerExternalId',
        'GatewayBuyers.id as gatewayBuyerId',
        'Buyers.email as buyerEmail',
        'Buyers.name as buyerName',
        'Buyers.telephone as buyerPhone',
        'Buyers.address as buyerAddress',
        'Buyers.document as buyerDocument',
      ])
      .where('Buyers.id', '=', buyerId)
      .where('GatewayBuyers.gatewayId', '=', gatewayId)
      .executeTakeFirstOrThrow()

    const { cardExternalId, ...buyerData } = data

    return cardId
      ? {
          ...data,
          cardExternalId: cardExternalId || null,
        }
      : {
          ...buyerData,
          cardExternalId: null,
        }
  }

  async setBuyerOneClickBuy(
    cmCookie: string,
    gatewayId: string,
    buyerId: string,
    cardId?: string,
    leadId?: string,
  ) {
    await this.redis.set(
      `{clickmax-payments}:hash:${cmCookie}`,
      JSON.stringify({
        gatewayId,
        buyerId,
        cardId,
        leadId,
      } satisfies OneClickBuyPayload),
      'PX',
      Env.CLICKMAX_PAYMENTS_COOKIE_EXPIRES_IN_MS + ADDITIONAL_EXPIRES_IN_MS,
    )
  }

  async getBuyerOneClickBuy(cmCookie: string) {
    const data = await this.redis.get(`{clickmax-payments}:hash:${cmCookie}`)

    return data ? (JSON.parse(data) as OneClickBuyPayload) : undefined
  }

  async getBuyerPurchases(buyerId: string) {
    const [subscriptions, transactions] = await Promise.all([
      this.subscriptionService.getSubscriptionsByBuyerId(buyerId),
      this.transactionsService.getTransactionDetailsByBuyerId(buyerId),
    ])

    const recurrencePeriodMap: Record<string, number> = {
      monthly: 1,
      quarterly: 3,
      'semi-annually': 6,
      yearly: 12,
    }

    const offerIds = [
      ...subscriptions.map(({ offerId }) => offerId),
      ...transactions.map(({ offerId }) => offerId),
    ]

    if (!offerIds.length) {
      return {
        plans: [],
        addons: [],
      }
    }

    const offers = await this.productsDb
      .selectFrom('Offers')
      .select(({ ref }) => [
        'Offers.id',
        'Offers.name',
        'Offers.ownerId',
        ref('Offers.additionalInfo')
          .$castTo<{
            plan?: { type?: string; recurrence?: number; priority?: number }
            renewalTime?: number
          }>()
          .as('additionalInfo'),
        'Offers.paymentMethods',
      ])
      .where('Offers.id', 'in', offerIds)
      .execute()

    const offerPlans = offers.filter((offer) => offer.additionalInfo?.plan?.type === 'plan')
    const offerAddons = offers.filter((offer) => offer?.additionalInfo?.plan?.type === 'addon')
    // Generate addon purchase details

    const addons: GetBuyerPurchases['addons'] = []

    const addonsSubscription = subscriptions.filter((sub) => {
      return offerAddons.some((offer) => offer.id === sub.offerId)
    })

    const addonsUniquePayments = transactions.filter((t) => {
      return offerAddons.some((offer) => offer.id === t.offerId)
    })

    for (const addonOffer of offerAddons) {
      const addonSubscription = addonsSubscription.find((sub) => sub.offerId === addonOffer.id)
      if (addonSubscription) {
        const transactions = await this.db
          .selectFrom('Transactions')
          .select([
            'Transactions.id',
            'Transactions.status',
            'Transactions.amount',
            'Transactions.createdAt',
            'Transactions.offerId',
            'Transactions.transactionsIds',
          ])
          .where('Transactions.status', '!=', 'pending')
          .where('Transactions.subscriptionId', '=', addonSubscription.id)
          .orderBy('Transactions.createdAt', 'desc')
          .execute()

        const lastTransaction = transactions[0]
        const frequency = recurrencePeriodMap[addonSubscription.frequency]

        const expireAt = lastTransaction
          ? addMonths(lastTransaction?.createdAt, frequency || 1)
          : addDays(addonSubscription.createdAt, addonSubscription.gracePeriod || 7)

        addons.push({
          id: addonSubscription.id,
          thumbnail: this.s3.projects.getUrl([
            addonOffer.ownerId,
            'offers',
            addonOffer.id,
            'thumbnail',
          ]),
          name: addonOffer.name,
          amount: addonSubscription.amount,
          card: addonSubscription.cardId
            ? {
                id: addonSubscription.cardId,
                brand: addonSubscription.cardBrand!,
                lastDigits: addonSubscription.cardLastDigits!,
              }
            : undefined,
          expireAt: expireAt,
          invoices: transactions.map((transaction) => ({
            id: transaction.id,
            amount: transaction.amount,
            createdAt: transaction.createdAt,
          })),
        })
        continue
      }

      const addonUniquePayments = addonsUniquePayments.filter((t) => t.offerId === addonOffer.id)
      if (!addonUniquePayments.length) continue

      const [addonLastPayment, ...addonPreviousPayments] = addonUniquePayments

      const frequency = addonOffer.additionalInfo.renewalTime

      const expireAt = addMonths(addonLastPayment!.createdAt, frequency || 1)

      addons.push({
        id: addonLastPayment!.id,
        thumbnail: this.s3.projects.getUrl([
          addonOffer.ownerId,
          'offers',
          addonOffer.id,
          'thumbnail',
        ]),
        name: addonOffer.name,
        amount: addonLastPayment!.amount,
        card: addonLastPayment!.cardId
          ? {
              id: addonLastPayment!.cardId,
              brand: addonLastPayment!.cardBrand!,
              lastDigits: addonLastPayment!.cardLastDigits!,
            }
          : undefined,
        expireAt: expireAt,
        invoices: addonPreviousPayments.map((transaction) => ({
          id: transaction.id,
          amount: transaction.amount,
          createdAt: transaction.createdAt,
        })),
      })
    }

    // Generate plan purchase details

    const plans: GetBuyerPurchases['plans'] = []

    for (const selectedPlanOffer of offerPlans) {
      const planSubscription = subscriptions.find((sub) => selectedPlanOffer.id === sub.offerId)
      const planUniquePayments = transactions.filter((t) => selectedPlanOffer.id === t.offerId)
      const plan = planSubscription || planUniquePayments[0]

      const purchase = {
        id: plan!.id,
        thumbnail: this.s3.projects.getUrl([
          selectedPlanOffer.ownerId,
          'offers',
          selectedPlanOffer.id,
          'thumbnail',
        ]),
        name: selectedPlanOffer.name,
        amount: plan!.amount,
        card: plan!.cardId
          ? {
              id: plan!.cardId,
              brand: plan!.cardBrand!,
              lastDigits: plan!.cardLastDigits!,
            }
          : undefined,
        expireAt: undefined,
        invoices: undefined,
        type: undefined,
      }

      if (planSubscription) {
        const transactions = await this.db
          .selectFrom('Transactions')
          .select([
            'Transactions.id',
            'Transactions.status',
            'Transactions.amount',
            'Transactions.createdAt',
            'Transactions.offerId',
            'Transactions.transactionsIds',
          ])
          .where('Transactions.status', '!=', 'pending')
          .where('Transactions.subscriptionId', '=', planSubscription.id)
          .orderBy('Transactions.createdAt', 'desc')
          .execute()

        const lastTransaction = transactions[0]
        const frequency = recurrencePeriodMap[planSubscription.frequency]

        const expireAt = lastTransaction
          ? addMonths(lastTransaction?.createdAt, frequency || 1)
          : addDays(planSubscription.createdAt, planSubscription.gracePeriod || 7)

        plans.push({
          ...purchase,
          expireAt,
          invoices: transactions.map((transaction) => ({
            id: transaction.id,
            amount: transaction.amount,
            createdAt: transaction.createdAt,
          })),
          type: 'subscription',
        })
      } else if (planUniquePayments.length) {
        const [planLastPayment, ...planPreviousPayments] = planUniquePayments

        const frequency = selectedPlanOffer.additionalInfo?.renewalTime

        const expireAt = addMonths(planLastPayment!.createdAt, frequency || 1)

        plans.push({
          ...purchase,
          expireAt,
          invoices: planPreviousPayments.map((transaction) => ({
            id: transaction.id,
            amount: transaction.amount,
            createdAt: transaction.createdAt,
          })),
          type: 'transaction',
        })
      }
    }

    return {
      plans,
      addons,
    }
  }
}
