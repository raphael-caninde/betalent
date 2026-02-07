import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import {
  BuyerSchema,
  GatewayBuyerSchema,
  GatewaySchema,
  GatewaySellerSchema,
  SellerSchema,
  TransactionSchema,
} from '@clickmax/models/payments'
import {
  DeliverableSchema,
  OfferDeliverableSchema,
  OfferSchema,
  ProductSchema,
} from '@clickmax/models/products'
import { describe, expect, it } from 'vitest'
import { createServices } from '../../services.js'
import { clickhouse, db, redisDb } from '../../util/tests/databases.js'

describe('Delivery', () => {
  it('works with token generation and validation', async () => {
    const services = createServices(db, redisDb, clickhouse)

    let buyer = await db
      .insertInto('payments.Buyers')
      .values(mockSchema(BuyerSchema, { config: { access: undefined } }))
      .returningAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeUndefined()

    const token = await services.deliveryService.sendToken(buyer.email, null)
    expect(token).toBeDefined()

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeDefined()
    expect(buyer.config.access!.token).toBe(token)

    // Invalid Token
    await expect(
      services.deliveryService.validateToken(buyer.email, token + 1),
    ).rejects.toThrowError('Invalid token')

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeDefined()
    expect(buyer.config.access!.tries).toBe(1)

    const response = await services.deliveryService.validateToken(buyer.email, token)

    expect(response.id).toBe(buyer.id)
  })

  it('fails after 3 tries', async () => {
    const services = createServices(db, redisDb, clickhouse)

    let buyer = await db
      .insertInto('payments.Buyers')
      .values(mockSchema(BuyerSchema, { config: { access: undefined } }))
      .returningAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeUndefined()

    const token = await services.deliveryService.sendToken(buyer.email, null)
    expect(token).toBeDefined()

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeDefined()
    expect(buyer.config.access!.token).toBe(token)
    expect(buyer.config.access!.tries).toBe(0)

    // Invalid Token
    await expect(
      services.deliveryService.validateToken(buyer.email, token + 1),
    ).rejects.toThrowError('Invalid token')

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeDefined()
    expect(buyer.config.access!.tries).toBe(1)

    // again
    await expect(
      services.deliveryService.validateToken(buyer.email, token + 2),
    ).rejects.toThrowError('Invalid token')

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeDefined()
    expect(buyer.config.access!.tries).toBe(2)

    // again
    await expect(
      services.deliveryService.validateToken(buyer.email, token + 3),
    ).rejects.toThrowError('Invalid token')

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeDefined()
    expect(buyer.config.access!.tries).toBe(3)

    // again
    await expect(
      services.deliveryService.validateToken(buyer.email, token + 3),
    ).rejects.toThrowError('Token expired or too many tries')

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeUndefined()

    // with right token
    await expect(services.deliveryService.validateToken(buyer.email, token)).rejects.toThrowError(
      'Invalid email or token',
    )

    buyer = await db
      .selectFrom('payments.Buyers')
      .where('id', '=', buyer.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(buyer.config.access).toBeUndefined()
  })
  it('ensures the listing of the buyers transactions with active deliveries', async () => {
    const services = createServices(db, redisDb, clickhouse)

    const owner = await db
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const [product, gateway] = await Promise.all([
      db
        .insertInto('products.Products')
        .values(mockSchema(ProductSchema, { ownerId: owner.id }))
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('payments.Gateways')
        .values(mockSchema(GatewaySchema))
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const [offer, deliverables, buyer, seller] = await Promise.all([
      db
        .insertInto('products.Offers')
        .values(
          mockSchema(OfferSchema, {
            ownerId: owner.id,
            productId: product.id,
            offerSupportEmailId: null,
          }),
        )
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('products.Deliverables')
        .values(mockSchema(DeliverableSchema, { ownerId: owner.id, deletedAt: null }))
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('payments.Buyers')
        .values(mockSchema(BuyerSchema))
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('payments.Sellers')
        .values(mockSchema(SellerSchema, { id: owner.id }))
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const [gatewayBuyer, gatewaySeller] = await Promise.all([
      db
        .insertInto('payments.GatewayBuyers')
        .values(mockSchema(GatewayBuyerSchema, { buyerId: buyer.id, gatewayId: gateway.id }))
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('payments.GatewaySellers')
        .values(mockSchema(GatewaySellerSchema, { sellerId: seller.id, gatewayId: gateway.id }))
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const [transaction] = await Promise.all([
      db
        .insertInto('payments.Transactions')
        .values(
          mockSchema(TransactionSchema, {
            gatewaySellerId: gatewaySeller.id,
            gatewayBuyerId: gatewayBuyer.id,
            offerId: offer.id,
            gatewayBuyerCardId: null,
            subscriptionId: null,
            status: 'paid',
            trackingId: null,
          }),
        )
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('products.OfferDeliverables')
        .values(
          mockSchema(OfferDeliverableSchema, {
            offerId: offer.id,
            deliverablesId: deliverables.id,
          }),
        )
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    {
      const getAllPurchaseDelivered = await services.deliveryService.getAllPurchasesDelivered(
        buyer.id,
        {
          order: 'asc',
        },
      )

      expect(getAllPurchaseDelivered).toBeDefined()
      expect(getAllPurchaseDelivered.length).toBe(1)
      expect(getAllPurchaseDelivered[0]?.id).toBe(transaction.id)
      expect(getAllPurchaseDelivered[0]?.offerId).toBe(offer.id)
      expect(getAllPurchaseDelivered[0]?.ownerId).toBe(owner.id)
    }

    await db
      .updateTable('products.Deliverables')
      .set({ deletedAt: new Date() })
      .where('id', '=', deliverables.id)
      .execute()

    {
      const getAllPurchaseDelivered = await services.deliveryService.getAllPurchasesDelivered(
        buyer.id,
        {
          order: 'asc',
        },
      )

      expect(getAllPurchaseDelivered).toBeDefined()
      expect(getAllPurchaseDelivered.length).toBe(0)
    }
  })
})
