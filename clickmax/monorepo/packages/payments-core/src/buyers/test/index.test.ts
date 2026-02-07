import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import type { Redis } from 'ioredis'
import { beforeAll, expect, test } from 'vitest'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { TestEnv } from '../../util/test/environment.js'
import { GatewayProviderMock, seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'
import { CreateOrUpdateBuyer } from '../models.js'
import { ADDITIONAL_EXPIRES_IN_MS } from '../services.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
})

test('Create or update buyer', async () => {
  const setup = await testSetup('Create or update buyer')
  const { services } = setup

  await mockBaseGenerator({ gateway: { options: { id: seedIoPayGatewayId } } })
  const gatewayProviderMock = new GatewayProviderMock()

  const email = `teste_${randomUUID()}@clickmax.io`

  // first run creates and the second run updates it
  for (let i = 0; i < 2; i++) {
    const payload = mockSchema(CreateOrUpdateBuyer, {
      name: 'Fulano de Tal',
      email,
      buyerId: undefined,
      leadId: null,
    })

    await services.buyer.createOrUpdateBuyer(gatewayProviderMock, payload)

    const buyer = await paymentsDb
      .selectFrom('Buyers')
      .selectAll()
      .where('email', '=', email)
      .executeTakeFirst()

    const { buyerId, ...payloadWithBuyerId } = payload
    expect(buyer).toStrictEqual({
      ...payloadWithBuyerId,
      id: expect.any(String),
      config: {},
      leadId: null,
      visitors: expect.any(Array),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })
  }

  expect(gatewayProviderMock.calls).toStrictEqual([
    { createCustomer: expect.anything() },
    { updateCustomer: expect.anything() },
  ])
})

test('Create or update buyer throws invalid name', async () => {
  const setup = await testSetup('Create or update buyer throws invalid name')
  const gatewayProviderMock = new GatewayProviderMock()
  const { services } = setup

  const email = `teste_${randomUUID()}@clickmax.io`

  const payload = mockSchema(CreateOrUpdateBuyer, {
    name: 'Fulano',
    email,
  })

  const createOrUpdate = async () =>
    await services.buyer.createOrUpdateBuyer(gatewayProviderMock, payload)

  await expect(createOrUpdate()).rejects.toThrow('Invalid name')

  expect(gatewayProviderMock.calls).toStrictEqual([])
})

test('Get buyer and card', async () => {
  const setup = await testSetup('Get buyer and card')
  const { services } = setup

  const {
    buyers: [buyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true, number: 1 },
  })

  const getBuyerAndCard = await services.buyer.getBuyerAndCard(
    buyer!.id,
    gatewayBuyerCards[buyer!.id]![0]!.id,
  )

  expect(getBuyerAndCard).toStrictEqual({
    address: buyer!.address,
    document: buyer!.document,
    email: buyer!.email,
    name: buyer!.name,
    telephone: buyer!.telephone,
    card: {
      brand: gatewayBuyerCards[buyer!.id]![0]!.brand,
      lastDigits: gatewayBuyerCards[buyer!.id]![0]!.lastDigits,
    },
  })
})

test('Get buyer', async () => {
  const setup = await testSetup('Get buyer')
  const { services } = setup

  const {
    buyers: [buyer],
  } = await mockBaseGenerator({ gateway: { options: { id: seedIoPayGatewayId } } })

  const getBuyerAndCard = await services.buyer.getBuyerAndCard(buyer!.id, randomUUID())

  expect(getBuyerAndCard).toStrictEqual({
    address: buyer!.address,
    document: buyer!.document,
    email: buyer!.email,
    name: buyer!.name,
    telephone: buyer!.telephone,
    card: undefined,
  })
})

test('Get buyer and card throws buyer not found', async () => {
  const setup = await testSetup('Get buyer and card throws buyer not found')
  const { services } = setup
  const getBuyerAndCard = async () =>
    await services.buyer.getBuyerAndCard(randomUUID(), randomUUID())

  await expect(getBuyerAndCard()).rejects.toThrow('no result')
})

test('Get buyer and card external id', async () => {
  const setup = await testSetup('Get buyer and card external id')
  const { services } = setup

  const {
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true, number: 1 },
  })

  const getBuyerAndCard = await services.buyer.getBuyerAndCardExternalIds(
    seedIoPayGatewayId,
    buyer!.id,
    gatewayBuyerCards[buyer!.id]![0]!.id,
  )

  expect(getBuyerAndCard).toStrictEqual({
    buyerExternalId: gatewayBuyer!.externalId,
    cardExternalId: gatewayBuyerCards[buyer!.id]![0]!.externalId,
    gatewayBuyerId: gatewayBuyerCards[buyer!.id]![0]!.gatewayBuyerId,
    buyerEmail: buyer!.email,
    buyerName: buyer!.name,
    buyerPhone: buyer!.telephone,
    buyerDocument: buyer!.document,
    buyerAddress: buyer!.address,
  })
})

test('Get buyer external id', async () => {
  const setup = await testSetup('Get buyer external id')
  const { services } = setup

  const {
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true, number: 1 },
  })

  const getBuyerAndCard = await services.buyer.getBuyerAndCardExternalIds(
    seedIoPayGatewayId,
    buyer!.id,
    randomUUID(),
  )

  expect(getBuyerAndCard).toStrictEqual({
    buyerExternalId: gatewayBuyer!.externalId,
    cardExternalId: null,
    gatewayBuyerId: gatewayBuyerCards[buyer!.id]![0]!.gatewayBuyerId,
    buyerEmail: buyer!.email,
    buyerName: buyer!.name,
    buyerPhone: buyer!.telephone,
    buyerDocument: buyer!.document,
    buyerAddress: buyer!.address,
  })
})

test('Get buyer and card  external id throws buyer not found', async () => {
  const setup = await testSetup('Get buyer and card external id throws buyer not found')
  const { services } = setup

  const getBuyerAndCard = async () =>
    await services.buyer.getBuyerAndCardExternalIds(randomUUID(), randomUUID(), randomUUID())

  await expect(getBuyerAndCard()).rejects.toThrow('no result')
})

test('Get buyer one click buy', async () => {
  const setup = await testSetup('Get buyer one click buy', {
    get: () => JSON.stringify(payload),
  } as unknown as Redis)
  const { services } = setup
  const payload = { buyerId: randomUUID(), cardId: randomUUID(), gatewayId: randomUUID() }

  expect(await services.buyer.getBuyerOneClickBuy('cmCookie')).toStrictEqual(payload)
})

test('Get null buyer one click buy', async () => {
  const setup = await testSetup('Get null buyer one click buy', {
    get: () => null,
  } as unknown as Redis)
  const { services } = setup

  expect(await services.buyer.getBuyerOneClickBuy('cmCookie')).toBeUndefined()
})

test('Set buyer one click buy', async () => {
  let mock: Array<string> = []
  const setup = await testSetup('Set buyer one click buy', {
    set: (...params: Array<string>) => {
      mock = params
    },
  } as unknown as Redis)
  const { services } = setup
  const payload = { buyerId: randomUUID(), cardId: randomUUID(), gatewayId: randomUUID() }

  await services.buyer.setBuyerOneClickBuy(
    'cmCookie',
    payload.gatewayId,
    payload.buyerId,
    payload.cardId,
  )

  expect(mock).toStrictEqual([
    '{clickmax-payments}:hash:cmCookie',
    `{"gatewayId":"${payload.gatewayId}","buyerId":"${payload.buyerId}","cardId":"${payload.cardId}"}`,
    'PX',
    TestEnv.CLICKMAX_PAYMENTS_COOKIE_EXPIRES_IN_MS + ADDITIONAL_EXPIRES_IN_MS,
  ])
})
