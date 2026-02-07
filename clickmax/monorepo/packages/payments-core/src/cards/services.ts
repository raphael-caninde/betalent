import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { FastifyBaseLogger } from 'fastify'
import type { createDispatcher, PaymentsEventDispatcher } from '../events/dispatcher.js'
import type { GatewayProvider } from '../gateways/providers/base.js'
import type { SubscriptionService } from '../subscription/services.js'
import type { CardSchema, CreateCard } from './models.js'

export class CardService {
  constructor(
    private db: PaymentsKyselyDb,
    private subscriptionService: SubscriptionService,
  ) {}

  async regularizeSubscription(
    provider: GatewayProvider,
    card: CardSchema,
    subscriptionId: string,
    buyerId: string,
    dispatcher: PaymentsEventDispatcher,
    log: FastifyBaseLogger | null,
  ) {
    const transactions = await this.db
      .selectFrom('Transactions')
      .select(['id', 'status'])
      .where('subscriptionId', '=', subscriptionId)
      .where('status', '=', 'failed')
      .orderBy('createdAt', 'desc')
      .execute()

    // for await (const transaction of transactions) {
    if (transactions.length) {
      const transaction = transactions[0]!
      await this.subscriptionService.recreateTransaction(provider, card, {
        transactionId: transaction.id,
      })
    }

    this.subscriptionService.updateSubscriptionById(
      provider,
      buyerId,
      subscriptionId,
      card.cardId,
      dispatcher,
      log,
    )
  }

  async storeCard(gatewayBuyerId: string, card: CreateCard) {
    const hasCard = await this.db
      .selectFrom('GatewayBuyerCards')
      .where('GatewayBuyerCards.gatewayBuyerId', '=', gatewayBuyerId)
      .executeTakeFirst()

    const cardDb = await this.db
      .insertInto('GatewayBuyerCards')
      .values({
        gatewayBuyerId,
        externalId: card.cardId,
        holderName: card.holderName,
        brand: card.brand,
        firstDigits: card.firstDigits,
        lastDigits: card.lastDigits,
        expirationMonth: card.expirationMonth,
        expirationYear: String(Number(card.expirationYear) % 2000),
        isDefault: !hasCard,
      })
      .returning(['id'])
      .executeTakeFirstOrThrow()

    return cardDb
  }

  async createCard(gatewayBuyerId: string, card: CreateCard) {
    const cardDb = await this.storeCard(gatewayBuyerId, card)

    return { externalId: card.cardId, cardId: cardDb.id }
  }

  async createCardByBuyerId(provider: GatewayProvider, buyerId: string, token: string) {
    const gatewayBuyer = await this.db
      .selectFrom('GatewayBuyers')
      .select(['id', 'externalId'])
      .where('buyerId', '=', buyerId)
      .executeTakeFirstOrThrow()

    const customerId = gatewayBuyer.externalId

    const responseCard = await provider.createCard({
      token,
      customerId,
    })

    const card: CreateCard = {
      cardId: responseCard.id,
      customerId,
      holderName: responseCard.holderName,
      brand: responseCard.cardBrand,
      lastDigits: responseCard.lastDigits,
      firstDigits: responseCard.firstDigits,
      expirationMonth: responseCard.expirationMonth,
      expirationYear: responseCard.expirationYear,
    }

    return await this.createCard(gatewayBuyer.id, card)
  }

  async getCardsByBuyerId(buyerId: string) {
    const cards = await this.db
      .selectFrom('GatewayBuyerCards')
      .innerJoin('GatewayBuyers', 'GatewayBuyerCards.gatewayBuyerId', 'GatewayBuyers.id')
      .select([
        'GatewayBuyerCards.id',
        'GatewayBuyerCards.brand',
        'GatewayBuyerCards.lastDigits',
        'GatewayBuyerCards.isDefault',
      ])
      .where('GatewayBuyers.buyerId', '=', buyerId)
      .orderBy('GatewayBuyerCards.isDefault', 'desc')
      .orderBy('GatewayBuyerCards.createdAt', 'desc')
      .execute()

    return cards
  }

  async deleteCardById(provider: GatewayProvider, cardId: string, buyerId: string) {
    const { externalCardId, externalBuyerId } = await this.db
      .selectFrom('GatewayBuyerCards')
      .innerJoin('GatewayBuyers', 'GatewayBuyerCards.gatewayBuyerId', 'GatewayBuyers.id')
      .select([
        'GatewayBuyerCards.externalId as externalCardId',
        'GatewayBuyers.externalId as externalBuyerId',
      ])
      .where('GatewayBuyerCards.id', '=', cardId)
      .where('GatewayBuyers.buyerId', '=', buyerId)
      .executeTakeFirstOrThrow()

    await provider.deleteCard({
      cardId: externalCardId,
      customerId: externalBuyerId,
    })

    await this.db.deleteFrom('GatewayBuyerCards').where('id', '=', cardId).execute()
  }

  async setDefaultCardById(
    provider: GatewayProvider,
    cardId: string,
    buyerId: string,
    dispatcher: ReturnType<typeof createDispatcher>,
    log: FastifyBaseLogger | null,
  ) {
    const gatewayBuyer = await this.db
      .selectFrom('GatewayBuyers')
      .select(['id'])
      .where('buyerId', '=', buyerId)
      .where('gatewayId', '=', provider.id)
      .executeTakeFirstOrThrow()

    const [, activeCard] = await Promise.all([
      this.db
        .updateTable('GatewayBuyerCards')
        .set({
          isDefault: false,
          updatedAt: new Date(),
        })
        .where('id', '!=', cardId)
        .where('gatewayBuyerId', '=', gatewayBuyer.id)
        .execute(),
      this.db
        .updateTable('GatewayBuyerCards')
        .set({
          isDefault: true,
          updatedAt: new Date(),
        })
        .returning(['id', 'externalId'])
        .where('id', '=', cardId)
        .where('gatewayBuyerId', '=', gatewayBuyer.id)
        .executeTakeFirstOrThrow(),
    ])

    const subscriptions = await this.subscriptionService.getSubscriptionsByBuyerId(buyerId)

    await Promise.all(
      subscriptions.map((subscription) =>
        this.subscriptionService.updateSubscriptionById(
          provider,
          buyerId,
          subscription.id,
          activeCard.id,
          dispatcher,
          log,
        ),
      ),
    )
  }
}
