import { randomUUID } from 'node:crypto'
import { sql } from 'kysely'
import { beforeAll, expect, test } from 'vitest'
import { apiDb, db, paymentsDb, productsDb } from '../../util/test/databases.js'
import { seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let transactionGenerator: typeof mocks.transactionGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  transactionGenerator = mocks.transactionGenerator
})

test('Send sales notification app', async () => {
  const services = (await testSetup('Send sales notification app')).services

  const {
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
    offers: [offer],
    gatewaySellers: [gatewaySeller],
    subscriptions: [subscription],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { status: 'active', externalId: randomUUID() } },
  })
  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]

  const transactionPayload = await transactionGenerator(
    offer!.id,
    gatewaySeller!.id,
    gatewayBuyer!.id,
    gatewayBuyerCard!.id,
    subscription!.id,
    {
      externalId: randomUUID(),
      status: 'paid',
      amount: offer!.originalPrice,
      type: 'credit',
      installments: 1,
      details: {
        installments: 1,
      },
      orderBumpIds: [],
    },
  )

  await services.transaction.sendsSalesNotificationToApp({
    data: {
      transactionId: transactionPayload.id,
      buyerName: buyer!.name,
      buyerEmail: buyer!.email,
      buyerId: buyer!.id,
      offerId: offer!.id,
      ownerId: offer!.ownerId,
      projectId: randomUUID(),
      type: 'pix',
    },
    log: null,
  })

  const event = await db
    .selectFrom('events.Messages')
    .selectAll()
    .where('events.Messages.event', '=', 'user.mobile.notify.v1')
    .where(sql`payload->>'id'`, '=', offer!.ownerId)
    .executeTakeFirst()

  expect(event).toEqual({
    id: expect.any(String),
    event: 'user.mobile.notify.v1',
    payload: {
      id: offer!.ownerId,
      notifications: expect.any(Array),
    },
    createdAt: expect.any(Date),
    traceContext: expect.any(Object),
  })
})
