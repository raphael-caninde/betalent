import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { BuyerSchema, PaymentsKyselyDb } from '@clickmax/models/payments'
import { OfferSchema, ProductSchema, ProductsKyselyDb } from '@clickmax/models/products'
import { Type } from '@sinclair/typebox'
import { Env } from '../src/util/environment.js'

await using paymentsDb = new PaymentsKyselyDb(Env)
await using productsDb = new ProductsKyselyDb(Env)

const gatewaySellersStream = paymentsDb
  .selectFrom('GatewaySellers')
  .select(['id', 'gatewayId', 'sellerId'])
  .where('GatewaySellers.deletedAt', 'is', null)
  .stream()

for await (const gatewaySeller of gatewaySellersStream) {
  const product = await productsDb
    .insertInto('Products')
    .values(mockSchema(ProductSchema, { ownerId: gatewaySeller.sellerId }))
    .returning(['id'])
    .executeTakeFirstOrThrow()

  const offer = await productsDb
    .insertInto('Offers')
    .values(
      mockSchema(OfferSchema, {
        productId: product.id,
        originalPrice: Math.floor(Math.random() * 1000000),
        offerSupportEmailId: null,
      }),
    )
    .returning(['id', 'originalPrice'])
    .executeTakeFirstOrThrow()

  for await (const _ of [...Array(30).keys()]) {
    const buyer = await paymentsDb
      .insertInto('Buyers')
      .values(mockSchema(BuyerSchema))
      .returning(['id'])
      .executeTakeFirstOrThrow()

    const gatewayBuyer = await paymentsDb
      .insertInto('GatewayBuyers')
      .values({
        buyerId: buyer.id,
        gatewayId: gatewaySeller.gatewayId,
        externalId: randomUUID(),
      })
      .returning(['id'])
      .executeTakeFirstOrThrow()

    const refunded = !!(Math.random() > 0.7)

    const type = mockSchema(
      Type.Union([Type.Literal('credit'), Type.Literal('pix'), Type.Literal('boleto')]),
    )

    const transaction = await paymentsDb
      .insertInto('Transactions')
      .values({
        offerId: offer.id,
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller.id,
        gatewayBuyerId: gatewayBuyer.id,
        status: refunded ? 'refunded' : 'paid',
        amount: offer.originalPrice,
        type,
        installments: type === 'credit' ? Math.floor(Math.random() * 12) + 1 : undefined,
        orderBumpIds: [],
      })
      .returning(['id'])
      .executeTakeFirstOrThrow()

    const transactionHistoriesPayload = [
      {
        transactionId: transaction.id,
        status: 'pending',
      },
      {
        transactionId: transaction.id,
        status: 'paid',
      },
    ]

    if (refunded) {
      transactionHistoriesPayload.push({
        transactionId: transaction.id,
        status: 'refunded',
      })
    }

    await paymentsDb
      .insertInto('TransactionHistories')
      .values(transactionHistoriesPayload)
      .execute()
  }
}
