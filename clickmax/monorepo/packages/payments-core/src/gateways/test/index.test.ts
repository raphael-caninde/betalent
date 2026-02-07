import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { CoproductionSchema, ProductsOfferPaymentMethodSchema } from '@clickmax/models/products'
import { beforeAll, expect, test } from 'vitest'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import {
  GatewayProviderMock,
  seedIoPayGatewayApiUrl,
  seedIoPayGatewayId,
} from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let gatewayGenerator: typeof mocks.gatewayGenerator
let cardPayloadGenerator: typeof mocks.cardPayloadGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  gatewayGenerator = mocks.gatewayGenerator
  cardPayloadGenerator = mocks.cardPayloadGenerator
})

test('Get gateway', async () => {
  const services = (await testSetup('Get gateway')).services
  await mockBaseGenerator({ gateway: { options: { id: seedIoPayGatewayId } } })
  const gateway = await services.gateway.getGateway('iopay')

  expect(gateway).toStrictEqual({
    id: seedIoPayGatewayId,
    externalId: expect.anything(),
    isActive: true,
    name: 'iopay',
    logoUrl: 'https://clickmax.localhost/logo',
    rate: 100,
    endpointUrl: seedIoPayGatewayApiUrl,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Get gateways', async () => {
  const services = (await testSetup('Get gateways')).services

  // Create a new gateway
  const mockGateway = await gatewayGenerator(randomUUID(), 'mock')

  const gateways = []
  for await (const gateway of services.gateway.getGatewaysStream()) {
    gateways.push(gateway)
  }

  // Filtrar apenas os gateways que é esperado
  const expectedGateways = gateways.filter(
    (g) => g.id === seedIoPayGatewayId || g.id === mockGateway.id,
  )

  expect(expectedGateways).toStrictEqual([
    {
      id: seedIoPayGatewayId,
      externalId: expect.anything(),
      isActive: true,
      name: 'iopay',
      logoUrl: 'https://clickmax.localhost/logo',
      rate: 100,
      endpointUrl: seedIoPayGatewayApiUrl,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
    {
      id: mockGateway.id,
      externalId: expect.anything(),
      isActive: mockGateway.isActive,
      name: mockGateway.name,
      logoUrl: mockGateway.logoUrl,
      rate: mockGateway.rate,
      endpointUrl: mockGateway.endpointUrl,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
  ])
})

test('Process transaction credit', async () => {
  const services = (await testSetup('Process transaction credit')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    product,
    buyers: [buyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
          credit: { active: true, installments: 10 },
        }),
        isRecurrent: false,
      },
    },
  })

  const transaction = await services.gateway.processTransaction(
    provider,
    {
      installments: 6,
      offer: offer!.hash,
      type: 'credit',
      cards: { iopay: await cardPayloadGenerator(buyer!.id) },
      buyer: buyer,
      recaptcha: '123',
      fingerprint: '123',
      linkCheckout: 'http://localhost:3000',
    },
    {
      ...offer!,
      projectId: product!.projectId,
    },
    undefined,
    [],
    [],
  )

  expect(transaction).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
    buyerId: buyer!.id,
    cardId: expect.any(String),
  })
})

test('Process transaction boleto', async () => {
  const services = (await testSetup('Process transaction boleto')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    product,
    buyers: [buyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
          boleto: { active: true },
        }),
        isRecurrent: false,
      },
    },
  })

  const transaction = await services.gateway.processTransaction(
    provider,
    {
      offer: offer!.hash,
      type: 'boleto',
      buyer,
      recaptcha: '123',
      fingerprint: '123',
      linkCheckout: 'http://localhost:3000',
    },
    {
      ...offer!,
      projectId: product!.projectId,
    },
    undefined,
    [],
    [],
  )

  expect(transaction).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
    buyerId: buyer!.id,
    cardId: undefined,
  })
})

test('Process transaction credit with order bump', async () => {
  const services = (await testSetup('Process transaction credit with order bump')).services
  const provider = new GatewayProviderMock()

  const offerOptions = {
    originalPrice: 10000,
    newPrice: null,
    paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
      credit: { active: true, installments: 12 },
    }),
    isRecurrent: false,
    deletedAt: null,
  }

  const NUMBER_OF_OFFERS = 3
  const {
    offers,
    product,
    buyers: [buyer],
    coproducers: [coproducer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: { number: NUMBER_OF_OFFERS, options: offerOptions },
    coproducer: { generate: true },
  })

  const coproductionsPayload = [
    mockSchema(CoproductionSchema, {
      offerId: offers[1]!.id,
      ownerId: coproducer!.id,
      email: coproducer!.email,
      commission: 20,
      status: 'active',
    }),
    mockSchema(CoproductionSchema, {
      offerId: offers[2]!.id,
      ownerId: coproducer!.id,
      email: coproducer!.email,
      commission: 30,
      status: 'active',
    }),
  ]
  await productsDb.insertInto('Coproductions').values(coproductionsPayload).execute()

  const transaction = await services.gateway.processTransaction(
    provider,
    {
      installments: 12,
      offer: offers[0]!.hash,
      type: 'credit',
      cards: { iopay: await cardPayloadGenerator(buyer!.id) },
      buyer,
      recaptcha: '123',
      fingerprint: '123',
      linkCheckout: 'http://localhost:3000',
    },
    {
      ...offers[0]!,
      projectId: product!.projectId,
    },
    undefined,
    [offers[1]!, offers[2]!],
    [],
  )

  expect(transaction).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
    buyerId: buyer!.id,
    cardId: expect.any(String),
  })

  const transactionDb = await paymentsDb
    .selectFrom('Transactions')
    .select(['amount'])
    .where('id', '=', transaction.id)
    .executeTakeFirstOrThrow()

  expect(transactionDb.amount).toBe(36000)
})

test('Process transaction boleto with order bump', async () => {
  const services = (await testSetup('Process transaction boleto with order bump')).services
  const provider = new GatewayProviderMock()

  const offerOptions = {
    originalPrice: 10000,
    newPrice: null,
    paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
      boleto: { active: true },
    }),
    isRecurrent: false,
    deletedAt: null,
  }

  const NUMBER_OF_OFFERS = 3
  const {
    offers,
    product,
    buyers: [buyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: { number: NUMBER_OF_OFFERS, options: offerOptions },
  })

  const transaction = await services.gateway.processTransaction(
    provider,
    {
      offer: offers[0]!.hash,
      type: 'boleto',
      buyer,
      recaptcha: '123',
      fingerprint: '123',
      linkCheckout: 'http://localhost:3000',
    },
    {
      ...offers[0]!,
      projectId: product!.projectId,
    },
    undefined,
    [offers[1]!, offers[2]!],
    [],
  )

  expect(transaction).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
    buyerId: buyer!.id,
    cardId: undefined,
  })

  const transactionDb = await paymentsDb
    .selectFrom('Transactions')
    .select(['amount'])
    .where('id', '=', transaction.id)
    .executeTakeFirstOrThrow()

  expect(transactionDb.amount).toBe(30000)
})

test('Process transaction one click buy credit', async () => {
  const services = (await testSetup('Process transaction one click buy credit')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    product,
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
          credit: { active: true, installments: 10 },
        }),
        isRecurrent: false,
      },
    },
    gatewayBuyerCard: { generate: true, number: 1 },
  })

  const oneClickBuyPayload = {
    buyerEmail: buyer!.email,
    buyerId: buyer!.id,
    buyerExternalId: gatewayBuyer!.externalId,
    cardId: gatewayBuyerCards[buyer!.id]![0]!.id,
    cardExternalId: gatewayBuyerCards[buyer!.id]![0]!.externalId,
    gatewayId: seedIoPayGatewayId,
    gatewayBuyerId: gatewayBuyer!.id,
  }

  const transaction = await services.gateway.processTransaction(
    provider,
    {
      installments: 6,
      offer: offer!.hash,
      type: 'credit',
      recaptcha: '123',
      fingerprint: '123',
      linkCheckout: 'http://localhost:3000',
    },
    {
      ...offer!,
      projectId: product!.projectId,
    },
    oneClickBuyPayload,
    [],
    [],
  )

  expect(transaction).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
    buyerId: buyer!.id,
    cardId: gatewayBuyerCards[buyer!.id]![0]!.id,
  })
})

test('Process transaction recurrence', async () => {
  const services = (await testSetup('Process transaction recurrence')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    product,
    buyers: [buyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[1]),
        isRecurrent: true,
      },
    },
  })

  const transaction = await services.gateway.processTransaction(
    provider,
    {
      installments: 6,
      offer: offer!.hash,
      type: 'credit',
      cards: { iopay: await cardPayloadGenerator(buyer!.id) },
      buyer,
      recaptcha: '123',
      fingerprint: '123',
      linkCheckout: 'http://localhost:3000',
    },
    {
      ...offer!,
      projectId: product!.projectId,
    },
    undefined,
    [],
    [],
  )

  expect(transaction).toStrictEqual({
    id: expect.any(String),
    status: 'completed',
    type: 'subscription',
    buyerId: buyer!.id,
    cardId: expect.any(String),
  })
})

test('Throw recurrence only allowed with card', async () => {
  const services = (await testSetup('Throw recurrence only allowed with card')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    product,
    buyers: [buyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[1]),
        isRecurrent: true,
      },
    },
  })

  const transaction = async () =>
    await services.gateway.processTransaction(
      provider,
      {
        installments: 6,
        offer: offer!.hash,
        type: 'credit',
        buyer,
        recaptcha: '123',
        fingerprint: '123',
        linkCheckout: 'http://localhost:3000',
      },
      {
        ...offer!,
        projectId: product!.projectId,
      },
      undefined,
      [],
      [],
    )

  await expect(transaction()).rejects.toThrow('Recurrence only allowed with card')
})

test('Get balance', async () => {
  const services = (await testSetup('Get balance')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
    gatewayBuyers: [gatewayBuyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[1]),
        isRecurrent: true,
      },
    },
  })

  await paymentsDb
    .insertInto('Transactions')
    .values({
      offerId: offer!.id,
      externalId: randomUUID(),
      gatewaySellerId: gatewaySeller!.id,
      gatewayBuyerId: gatewayBuyer!.id,
      status: 'paid',
      amount: offer!.originalPrice,
      type: 'credit',
      installments: 1,
      details: {
        installments: 1,
      },
      orderBumpIds: [],
    })
    .execute()

  const transaction = await services.gateway.getBalance(provider, seller!.id)

  expect(transaction).toStrictEqual({
    availableBalance: 0,
    pendingBalance: 10000,
  })
})

test('Process transaction credit with coproduction', async () => {
  const services = (await testSetup('Process transaction credit with coproduction')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    product,
    buyers: [buyer],
    coproducers: [coproducer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
          credit: { active: true, installments: 10 },
        }),
        isRecurrent: false,
      },
    },
    coproducer: { generate: true },
  })

  const coproductionPayload = mockSchema(CoproductionSchema, {
    offerId: offer!.id,
    ownerId: coproducer!.id,
    email: coproducer!.email,
    commission: 20,
    status: 'active',
  })
  await productsDb.insertInto('Coproductions').values(coproductionPayload).execute()

  const transaction = await services.gateway.processTransaction(
    provider,
    {
      installments: 6,
      offer: offer!.hash,
      type: 'credit',
      cards: { iopay: await cardPayloadGenerator(buyer!.id) },
      buyer,
      recaptcha: '123',
      fingerprint: '123',
      linkCheckout: 'http://localhost:3000',
    },
    {
      ...offer!,
      projectId: product!.projectId,
    },
    undefined,
    [],
    [],
  )

  expect(transaction).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
    buyerId: buyer!.id,
    cardId: expect.any(String),
  })
})
