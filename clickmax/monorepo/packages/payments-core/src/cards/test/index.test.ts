import { randomUUID } from 'node:crypto'
import type { FastifyInstance } from 'fastify'
import { beforeAll, expect, test } from 'vitest'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import {
  GatewayProviderMock,
  seedIoPayGatewayId,
  seedTictoGatewayId,
} from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let buyerGenerator: typeof mocks.buyerGenerator
let gatewayBuyerCardGenerator: typeof mocks.gatewayBuyerCardGenerator
let gatewayBuyerGenerator: typeof mocks.gatewayBuyerGenerator
let userGenerator: typeof mocks.userGenerator
let gatewayGenerator: typeof mocks.gatewayGenerator
let cardPayloadGenerator: typeof mocks.cardPayloadGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  buyerGenerator = mocks.buyerGenerator
  gatewayBuyerCardGenerator = mocks.gatewayBuyerCardGenerator
  gatewayBuyerGenerator = mocks.gatewayBuyerGenerator
  gatewayGenerator = mocks.gatewayGenerator
  userGenerator = mocks.userGenerator
  cardPayloadGenerator = mocks.cardPayloadGenerator
})

test('Create or update card', async () => {
  const services = (await testSetup('Create or update card')).services
  const {
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
  })

  const payload = await cardPayloadGenerator(buyer!.id)

  const { cardId } = await services.card.createCard(gatewayBuyer!.id, payload)

  const gatewayBuyerCards = await paymentsDb
    .selectFrom('GatewayBuyerCards')
    .selectAll()
    .where('gatewayBuyerId', '=', gatewayBuyer!.id)
    .where('GatewayBuyerCards.id', '=', cardId)
    .executeTakeFirstOrThrow()

  expect(gatewayBuyerCards).toStrictEqual({
    id: expect.any(String),
    externalId: expect.any(String),
    gatewayBuyerId: gatewayBuyer!.id,
    holderName: payload.holderName,
    brand: payload.brand,
    firstDigits: payload.firstDigits,
    lastDigits: payload.lastDigits,
    expirationMonth: payload.expirationMonth,
    expirationYear: payload.expirationYear.slice(-2),
    isDefault: true,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Get cards by buyer id', async () => {
  const services = (await testSetup('Get cards by buyer id')).services

  const NUMBER_OF_CARDS = 5
  const {
    buyers: [buyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true, number: NUMBER_OF_CARDS },
  })

  // Sorting mock cards
  const expectedCardsPayload = gatewayBuyerCards[buyer!.id]!.sort((a, b) => {
    if (a.isDefault && !b.isDefault) return -1
    if (!a.isDefault && b.isDefault) return 1
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  }).map(({ id, brand, lastDigits, isDefault }) => ({
    id,
    brand,
    lastDigits,
    isDefault,
  }))

  // API response
  const cards = await services.card.getCardsByBuyerId(buyer!.id)
  expect(cards).toStrictEqual(expectedCardsPayload)
})

test('Create card by buyer id', async () => {
  const services = (await testSetup('Create card by buyer id')).services
  const gatewayProviderMock = new GatewayProviderMock()

  const {
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
  })

  const { cardId } = await services.card.createCardByBuyerId(
    gatewayProviderMock,
    buyer!.id,
    randomUUID(),
  )

  const { gatewayBuyerId } = await paymentsDb
    .selectFrom('GatewayBuyerCards')
    .select(['gatewayBuyerId'])
    .where('id', '=', cardId)
    .executeTakeFirstOrThrow()

  expect(gatewayBuyerId).toStrictEqual(gatewayBuyer!.id)

  expect(gatewayProviderMock.calls).toStrictEqual([{ createCard: expect.anything() }])
})

test('Delete card by id', async () => {
  const gatewayProviderMock = new GatewayProviderMock()
  const services = (await testSetup('Delete card by id')).services

  const userPayload = await userGenerator()
  const buyerPayload = await buyerGenerator(userPayload)

  const gatewayBuyersPayload = await Promise.all([
    gatewayBuyerGenerator(seedIoPayGatewayId, buyerPayload.id),
    gatewayBuyerGenerator(seedIoPayGatewayId, buyerPayload.id),
  ])

  const gatewayBuyerCardPayload = await Promise.all([
    gatewayBuyerCardGenerator(gatewayBuyersPayload[0]!.id, true),
    gatewayBuyerCardGenerator(gatewayBuyersPayload[0]!.id),
    gatewayBuyerCardGenerator(gatewayBuyersPayload[1]!.id, true),
  ])

  await services.card.deleteCardById(
    gatewayProviderMock,
    gatewayBuyerCardPayload[0]!.id,
    buyerPayload.id,
  )

  const cards = await paymentsDb
    .selectFrom('GatewayBuyerCards')
    .select(['id'])
    .where('GatewayBuyerCards.gatewayBuyerId', '=', gatewayBuyersPayload[0]!.id)
    .execute()

  expect(cards).toStrictEqual([
    {
      id: gatewayBuyerCardPayload[1]!.id,
    },
  ])

  expect(gatewayProviderMock.calls).toStrictEqual([{ deleteCard: expect.anything() }])
})

test('set default card by id', async () => {
  const dispatcherMock: Array<unknown> = []
  const gatewayProviderMock = new GatewayProviderMock()

  const setup = await testSetup('set default card by id')
  const services = setup.services

  const userPayload = await userGenerator()
  const buyerPayload = await buyerGenerator(userPayload)

  await gatewayGenerator(seedTictoGatewayId, 'ticto')

  const gatewayBuyersPayload = await Promise.all([
    gatewayBuyerGenerator(seedIoPayGatewayId, buyerPayload.id),
    gatewayBuyerGenerator(seedTictoGatewayId, buyerPayload.id),
  ])

  const gatewayBuyerCardPayload = await Promise.all([
    gatewayBuyerCardGenerator(gatewayBuyersPayload[0]!.id, false, '1'),
    gatewayBuyerCardGenerator(gatewayBuyersPayload[0]!.id, false, '2'),
    gatewayBuyerCardGenerator(gatewayBuyersPayload[0]!.id, true, '3'),
    gatewayBuyerCardGenerator(gatewayBuyersPayload[1]!.id, true, '4'),
  ])

  await services.card.setDefaultCardById(
    gatewayProviderMock,
    gatewayBuyerCardPayload[0]!.id,
    buyerPayload.id,
    {
      dispatch: (...params: Array<unknown>) => dispatcherMock.push(params),
    } as unknown as FastifyInstance['dispatcher'],
    setup.logger,
  )

  const cards = await paymentsDb
    .selectFrom('GatewayBuyerCards')
    .select(['id', 'isDefault'])
    .where((eb) =>
      eb.or([
        eb('gatewayBuyerId', '=', gatewayBuyersPayload[0]!.id),
        eb('gatewayBuyerId', '=', gatewayBuyersPayload[1]!.id),
      ]),
    )
    .orderBy('externalId')
    .execute()

  expect(cards).toStrictEqual([
    {
      id: gatewayBuyerCardPayload[0]!.id,
      isDefault: true,
    },
    {
      id: gatewayBuyerCardPayload[1]!.id,
      isDefault: false,
    },
    {
      id: gatewayBuyerCardPayload[2]!.id,
      isDefault: false,
    },
    {
      id: gatewayBuyerCardPayload[3]!.id,
      isDefault: true,
    },
  ])
})
