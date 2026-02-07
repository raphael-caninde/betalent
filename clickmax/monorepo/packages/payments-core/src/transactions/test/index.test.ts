import { randomUUID } from 'node:crypto'
import { addMonths } from 'date-fns'
import { sql } from 'kysely'
import { beforeAll, expect, test } from 'vitest'
import { DEFAULT_SPLIT_PERCENTAGE } from '../../util/configs.js'
import { Env } from '../../util/environment.js'
import { getFilterDates } from '../../util/getFilterDates.js'
import { apiDb, paymentsDb, productsDb, redisDb } from '../../util/test/databases.js'
import { mockDispatcherLog } from '../../util/test/dispatcherMocks.js'
import { fetch } from '../../util/test/fetchMocks.js'
import {
  GatewayProviderMock,
  seedIoPayGatewayId,
  seedIoPayGatewayName,
} from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { queues } from '../../util/test/queues.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let transactionGenerator: typeof mocks.transactionGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  transactionGenerator = mocks.transactionGenerator
})

test('Create transaction', async () => {
  const services = (await testSetup('Create transaction')).services
  const provider = new GatewayProviderMock()
  const {
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice: 10000 } },
  })

  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
  const cardExternalId = randomUUID()

  const transactionResponse = await services.transaction.createTransaction(
    provider,
    {
      offerId: offer!.id,
      sellerId: seller!.id,
      gatewayId: seedIoPayGatewayId,
      amount: offer!.originalPrice,
      gatewayBuyerId: gatewayBuyer!.id,
      buyerExternalId: gatewayBuyer!.externalId,
      cardExternalId,
      cardId: gatewayBuyerCard!.id,
      installments: 2,
      type: 'credit',
      orderBumpIds: [],
    },
    [],
    [],
  )

  expect(transactionResponse).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
  })

  expect(provider.calls).toStrictEqual([
    {
      makeTransaction: {
        amount: 10000,
        cardId: cardExternalId,
        currency: 'BRL',
        customerId: gatewayBuyer!.externalId,
        installments: 2,
        sellerId: Env.CLICKMAX_IOPAY_SELLER_ID,
        splitRules: [
          {
            feeType: 'free',
            sellerId: gatewaySeller!.externalId,
            splitType: 'fixed',
            splitValue: 9400,
            type: 'seller',
          },
        ],
        type: 'credit',
      },
    },
  ])

  const transaction = await paymentsDb
    .selectFrom('Transactions')
    .where('id', '=', transactionResponse.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(transaction).toStrictEqual({
    id: transactionResponse.id,
    offerId: offer!.id,
    externalId: expect.any(String),
    gatewaySellerId: gatewaySeller!.id,
    gatewayBuyerId: gatewayBuyer!.id,
    subscriptionId: null,
    gatewayBuyerCardId: gatewayBuyerCard!.id,
    amount: 10000,
    status: 'paid',
    type: 'credit',
    installments: 2,
    orderBumpIds: [],
    transactionsIds: [],
    details: expect.any(Object),
    trackingId: null,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })

  const transactionHistory = await paymentsDb
    .selectFrom('TransactionHistories')
    .where('transactionId', '=', transaction.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(transactionHistory).toStrictEqual({
    id: expect.any(String),
    transactionId: transaction.id,
    payload: null,
    status: 'paid',
    createdAt: expect.any(Date),
  })
})

test('Create transaction with coproduction', async () => {
  const services = (await testSetup('Create transaction with coproduction')).services
  const transactionsCalls: Array<any> = []
  const provider = new GatewayProviderMock({
    makeTransaction: (payload) => {
      transactionsCalls.push(payload)

      return {
        id: randomUUID(),
        status: 'paid',
        type: 'credit',
      }
    },
  })

  const {
    gateway,
    gatewayBuyerCards,
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    coproducers: [coproducer],
    coproducerGatewaySellers: [coproducerGatewaySeller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    coproducer: { generate: true },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice: 10000 } },
  })
  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]

  const transactionResponse = await services.transaction.createTransaction(
    provider,
    {
      offerId: offer!.id,
      sellerId: seller!.id,
      gatewayId: gateway!.id,
      amount: offer!.originalPrice,
      gatewayBuyerId: gatewayBuyer!.id,
      buyerExternalId: gatewayBuyer!.externalId,
      cardExternalId: gatewayBuyerCard!.externalId,
      cardId: gatewayBuyerCard!.id,
      installments: 2,
      type: 'credit',
      orderBumpIds: [],
    },
    [
      {
        ownerId: coproducer!.id,
        commission: 50,
        newPrice: null,
        originalPrice: 10000,
        offerId: offer!.id,
      },
    ],
    [],
  )

  expect(transactionResponse).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
  })

  expect(provider.calls).toStrictEqual([
    {
      makeTransaction: {
        amount: 10000,
        cardId: gatewayBuyerCard!.externalId,
        currency: 'BRL',
        customerId: gatewayBuyer!.externalId,
        installments: 2,
        sellerId: Env.CLICKMAX_IOPAY_SELLER_ID,
        splitRules: [
          {
            feeType: 'free',
            sellerId: gatewaySeller!.externalId,
            splitType: 'fixed',
            splitValue: 4700,
            type: 'seller',
          },
          {
            feeType: 'free',
            sellerId: coproducerGatewaySeller!.externalId,
            splitType: 'fixed',
            splitValue: 4700,
            type: 'coproduction',
          },
        ],
        type: 'credit',
      },
    },
  ])

  const transaction = await paymentsDb
    .selectFrom('Transactions')
    .where('id', '=', transactionResponse.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(transaction).toStrictEqual({
    id: transactionResponse.id,
    offerId: offer!.id,
    externalId: expect.any(String),
    gatewaySellerId: gatewaySeller!.id,
    gatewayBuyerId: gatewayBuyer!.id,
    subscriptionId: null,
    gatewayBuyerCardId: gatewayBuyerCard!.id,
    amount: 10000,
    status: 'paid',
    type: 'credit',
    installments: 2,
    orderBumpIds: [],
    transactionsIds: [],
    details: expect.any(Object),
    trackingId: null,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })

  const transactionHistory = await paymentsDb
    .selectFrom('TransactionHistories')
    .where('transactionId', '=', transaction.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(transactionHistory).toStrictEqual({
    id: expect.any(String),
    transactionId: transaction.id,
    payload: null,
    status: 'paid',
    createdAt: expect.any(Date),
  })

  expect(transactionsCalls).toStrictEqual([
    {
      amount: 10000,
      type: 'credit',
      installments: 2,
      currency: 'BRL',
      customerId: gatewayBuyer!.externalId,
      cardId: gatewayBuyerCard!.externalId,
      sellerId: Env.CLICKMAX_IOPAY_SELLER_ID,
      splitRules: [
        {
          feeType: 'free',
          splitType: 'fixed',
          splitValue: 4700,
          sellerId: gatewaySeller!.externalId,
          type: 'seller',
        },
        {
          feeType: 'free',
          splitType: 'fixed',
          splitValue: 4700,
          sellerId: coproducerGatewaySeller!.externalId,
          type: 'coproduction',
        },
      ],
    },
  ])
})

test('Create transaction with affiliation', async () => {
  const services = (await testSetup('Create transaction with affiliation')).services
  const provider = new GatewayProviderMock()

  const {
    gateway,
    gatewayBuyerCards,
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    affiliates: [affiliate],
    affiliateGatewaySellers: [affiliateGatewaySeller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    affiliate: { generate: true },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice: 10000 } },
  })
  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
  const cardExternalId = randomUUID()

  const transactionResponse = await services.transaction.createTransaction(
    provider,
    {
      offerId: offer!.id,
      sellerId: seller!.id,
      gatewayId: gateway!.id,
      amount: offer!.originalPrice,
      gatewayBuyerId: gatewayBuyer!.id,
      buyerExternalId: gatewayBuyer!.externalId,
      cardExternalId,
      cardId: gatewayBuyerCard!.id,
      installments: 2,
      type: 'credit',
      orderBumpIds: [],
    },
    [],
    [
      {
        affiliateId: affiliate!.id,
        commission: 50,
        hash: offer!.hash,
        newPrice: offer!.newPrice,
        originalPrice: offer!.originalPrice,
        offerId: offer!.id,
      },
    ],
  )

  expect(transactionResponse).toStrictEqual({
    id: expect.any(String),
    status: 'paid',
    type: 'credit',
  })

  expect(provider.calls).toStrictEqual([
    {
      makeTransaction: {
        amount: 10000,
        cardId: cardExternalId,
        currency: 'BRL',
        customerId: gatewayBuyer!.externalId,
        installments: 2,
        sellerId: Env.CLICKMAX_IOPAY_SELLER_ID,
        splitRules: [
          {
            feeType: 'free',
            sellerId: gatewaySeller!.externalId,
            splitType: 'fixed',
            splitValue: 4700,
            type: 'seller',
          },
          {
            feeType: 'free',
            sellerId: affiliateGatewaySeller!.externalId,
            splitType: 'fixed',
            splitValue: 4700,
            type: 'affiliation',
          },
        ],
        type: 'credit',
      },
    },
  ])

  const transaction = await paymentsDb
    .selectFrom('Transactions')
    .where('id', '=', transactionResponse.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(transaction).toStrictEqual({
    id: transactionResponse.id,
    offerId: offer!.id,
    externalId: expect.any(String),
    gatewaySellerId: gatewaySeller!.id,
    gatewayBuyerId: gatewayBuyer!.id,
    subscriptionId: null,
    gatewayBuyerCardId: gatewayBuyerCard!.id,
    amount: 10000,
    status: 'paid',
    type: 'credit',
    installments: 2,
    orderBumpIds: [],
    transactionsIds: [],
    details: expect.any(Object),
    trackingId: null,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })

  const transactionHistory = await paymentsDb
    .selectFrom('TransactionHistories')
    .where('transactionId', '=', transaction.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(transactionHistory).toStrictEqual({
    id: expect.any(String),
    transactionId: transaction.id,
    payload: null,
    status: 'paid',
    createdAt: expect.any(Date),
  })

  const affiliateSplits = await paymentsDb
    .selectFrom('AffiliateSplits')
    .select(['amount', 'commission', 'gatewaySellerId'])
    .where('transactionId', '=', transaction.id)
    .execute()

  expect(affiliateSplits).toStrictEqual([
    {
      amount: 4700,
      commission: 47,
      gatewaySellerId: affiliateGatewaySeller!.id,
    },
  ])
})

test('Get transaction with offers', async () => {
  const services = (await testSetup('Get transaction with offers')).services

  const NUMBER_OF_BUYERS = 11
  const {
    buyers,
    gatewayBuyerCards,
    gatewayBuyers,
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    buyer: { number: NUMBER_OF_BUYERS },
  })

  for await (const buyer of buyers) {
    const gatewayBuyer = gatewayBuyers.find((gb) => gb.buyerId === buyer.id)
    const gatewayBuyerCard = gatewayBuyerCards[buyer.id]![0]
    const refunded = !!(Math.random() > 0.7)

    const transactionPayload = await transactionGenerator(
      offer!.id,
      gatewaySeller!.id,
      gatewayBuyer!.id,
      gatewayBuyerCard!.id,
      null,
      {
        externalId: randomUUID(),
        status: refunded ? 'refunded' : 'paid',
        amount: offer!.originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    )

    const transactionHistoriesPayload = [
      {
        transactionId: transactionPayload.id,
        status: 'pending',
      },
      {
        transactionId: transactionPayload.id,
        status: 'paid',
      },
    ]

    if (refunded) {
      transactionHistoriesPayload.push({
        transactionId: transactionPayload.id,
        status: 'refunded',
      })
    }

    await paymentsDb
      .insertInto('TransactionHistories')
      .values(transactionHistoriesPayload)
      .execute()
  }

  const transactionResponse = await services.transaction.getTransactionsWithOffers(
    seller!.id,
    {
      page: 1,
      perPage: 10,
    },
    {
      filterDate: new Date(),
      range: 'all',
      status: 'all',
    },
    undefined,
  )

  expect(transactionResponse.meta).toStrictEqual({
    countItens: 11,
    countPages: 2,
    perPage: 10,
  })
  expect(transactionResponse.meta).toStrictEqual({
    countItens: 11,
    countPages: 2,
    perPage: 10,
  })
  expect(transactionResponse.data[0]).toStrictEqual({
    id: expect.any(String),
    name: expect.any(String),
    email: expect.any(String),
    status: expect.any(String),
    product: expect.any(String),
    value: expect.any(Number),
    type: expect.any(String),
    gateway: seedIoPayGatewayName,
    installmentValue: expect.any(Number),
    installments: expect.any(Number),
    orderBumps: [],
    utm: undefined,
    affiliation: undefined,
    clickmaxFee: expect.any(Number),
    coproductions: expect.any(Array),
    subscriptionId: null,
    createdAt: expect.any(Date),
  })
})

test('Get a subscription transactions with offers', async () => {
  const services = (await testSetup('Get a subscription transactions with offers')).services

  const NUMBER_OF_TRANSACTIONS = 11
  const {
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
    subscriptions: [subscription],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { status: 'active', externalId: randomUUID() } },
  })
  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]

  for await (const _ of Array.from({ length: NUMBER_OF_TRANSACTIONS })) {
    const refunded = !!(Math.random() > 0.7)

    const transactionPayload = await transactionGenerator(
      offer!.id,
      gatewaySeller!.id,
      gatewayBuyer!.id,
      gatewayBuyerCard!.id,
      subscription!.id,
      {
        externalId: randomUUID(),
        status: refunded ? 'refunded' : 'paid',
        amount: offer!.originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    )

    const transactionHistoriesPayload = [
      {
        transactionId: transactionPayload.id,
        status: 'pending',
      },
      {
        transactionId: transactionPayload.id,
        status: 'paid',
      },
    ]

    if (refunded) {
      transactionHistoriesPayload.push({
        transactionId: transactionPayload.id,
        status: 'refunded',
      })
    }

    await paymentsDb
      .insertInto('TransactionHistories')
      .values(transactionHistoriesPayload)
      .execute()
  }

  const transactionResponse = await services.transaction.getTransactionsWithOffers(
    seller!.id,
    {
      page: 1,
      perPage: 10,
    },
    {
      filterDate: new Date(),
      range: 'all',
      status: 'all',
    },
    subscription!.id,
  )

  expect(transactionResponse.meta).toStrictEqual({
    countItens: 11,
    countPages: 2,
    perPage: 10,
  })
  expect(transactionResponse.meta).toStrictEqual({
    countItens: 11,
    countPages: 2,
    perPage: 10,
  })
  expect(transactionResponse.data[0]).toStrictEqual({
    id: expect.any(String),
    name: expect.any(String),
    email: expect.any(String),
    status: expect.any(String),
    product: expect.any(String),
    value: expect.any(Number),
    type: expect.any(String),
    gateway: seedIoPayGatewayName,
    installmentValue: expect.any(Number),
    installments: expect.any(Number),
    orderBumps: [],
    utm: undefined,
    affiliation: undefined,
    clickmaxFee: expect.any(Number),
    coproductions: expect.any(Array),
    subscriptionId: subscription!.id,
    createdAt: expect.any(Date),
  })
})

test('Get transaction with offers when doesnt have', async () => {
  const services = (await testSetup('Get transaction with offers when doesnt have')).services

  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
  })

  const transactionResponse = await services.transaction.getTransactionsWithOffers(
    seller!.id,
    {
      page: 1,
      perPage: 10,
    },
    {
      range: 'all',
      filterDate: new Date(),
    },
    undefined,
  )

  expect(transactionResponse.meta).toStrictEqual({
    countItens: 0,
    countPages: 0,
    perPage: 10,
  })
  expect(transactionResponse.data[0]).toBeUndefined()
})

test('Get transaction metrics', async () => {
  const services = (await testSetup('Get transaction metrics')).services

  const statuses = [
    'pending',
    'paid',
    'canceled',
    'refunded',
    'failed',
    'chargedBack',
    'dispute',
  ] as const
  const NUMBER_OF_TRANSACTIONS = Math.floor(Math.random() * 19) + statuses.length

  // Create a payload for each status
  const initialPayloads = statuses.map((status) => ({
    month: Math.random() < 0.5 ? 0 : -1,
    status,
  }))

  // Fill the rest of the array with random payloads
  const additionalPayloads = Array.from(
    { length: Math.max(0, NUMBER_OF_TRANSACTIONS - statuses.length) },
    () => ({
      month: Math.random() < 0.5 ? 0 : -1,
      status: statuses[Math.floor(Math.random() * statuses.length)],
    }),
  )

  // Combine the initial payloads with the additional ones and shuffle the array
  const payloads = [...initialPayloads, ...additionalPayloads].sort(() => Math.random() - 0.5)

  const NUMBER_OF_BUYERS = payloads.length
  const {
    buyers,
    gatewayBuyers,
    gatewayBuyerCards,
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice: 100 } },
    buyer: { number: NUMBER_OF_BUYERS },
  })

  for await (const [i, payload] of payloads.entries()) {
    const buyer = buyers[i]
    const gatewayBuyer = gatewayBuyers.find((gb) => gb.buyerId === buyer!.id)
    const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
    const createdAt = addMonths(new Date(), payload.month)

    await transactionGenerator(
      offer!.id,
      gatewaySeller!.id,
      gatewayBuyer!.id,
      gatewayBuyerCard!.id,
      null,
      {
        externalId: randomUUID(),
        status: payload.status,
        amount: offer!.originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
        createdAt,
      },
    )
  }
  const range = 'all'
  const { filterDate, lastTransactionFilterDate } = getFilterDates(range)
  const transactionResponse = await services.transaction.getTransactionsMetrics({
    ownerId: seller!.id,
    filterDate,
    range,
    lastTransactionFilterDate,
  })

  expect(transactionResponse.sales).toStrictEqual({
    value: payloads.length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.length,
  })
  expect(transactionResponse.canceled).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'canceled').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'canceled').length,
  })
  expect(transactionResponse.earnings).toStrictEqual({
    value:
      (payloads.filter((payload) => payload.status === 'paid').length *
        offer!.originalPrice *
        DEFAULT_SPLIT_PERCENTAGE) /
      100,
    percentage: 0,
    difference: 0,
    lastValue:
      (payloads.filter((payload) => payload.status === 'paid').length *
        offer!.originalPrice *
        DEFAULT_SPLIT_PERCENTAGE) /
      100,
  })
  expect(transactionResponse.byStatus.all).toStrictEqual({
    value: payloads.length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.length,
  })
  expect(transactionResponse.byStatus.canceled).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'canceled').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'canceled').length,
  })
  expect(transactionResponse.byStatus.chargedBack).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'chargedBack').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'chargedBack').length,
  })
  expect(transactionResponse.byStatus.dispute).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'dispute').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'dispute').length,
  })
  expect(transactionResponse.byStatus.failed).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'failed').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'failed').length,
  })
  expect(transactionResponse.byStatus.paid).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'paid').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'paid').length,
  })
  expect(transactionResponse.byStatus.pending).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'pending').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'pending').length,
  })
  expect(transactionResponse.byStatus.refunded).toStrictEqual({
    value: payloads.filter((payload) => payload.status === 'refunded').length,
    percentage: 0,
    difference: 0,
    lastValue: payloads.filter((payload) => payload.status === 'refunded').length,
  })
})

test('Get transaction details for refund', async () => {
  const services = (await testSetup('Get transaction details for refund')).services

  const transactionExternalId = randomUUID()
  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    offers: [offer],
    sellers: [seller],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        externalId: transactionExternalId,
        status: 'paid',
        amount: originalPrice,
        type: 'credit',
        installments: 1,
        orderBumpIds: [],
      },
    },
  })

  const transactionResponse = await services.transaction.getTransactionDetailsForRefund(
    seller!.id,
    transaction!.id,
  )

  expect(transactionResponse).toStrictEqual({
    gatewayName: seedIoPayGatewayName,
    externalId: transactionExternalId,
    amount: offer!.originalPrice,
    subscriptionId: null,
  })
})

test('Get transaction details', async () => {
  const services = (await testSetup('Get transaction details')).services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    offers: [offer],
    sellers: [seller],
    buyers: [buyer],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: originalPrice,
        type: 'credit',
        installments: 1,
        orderBumpIds: [],
      },
    },
  })

  const transactionHistoriesPayload = await paymentsDb
    .insertInto('TransactionHistories')
    .values([
      {
        transactionId: transaction!.id,
        status: 'pending',
        createdAt: new Date(),
      },
      {
        transactionId: transaction!.id,
        status: 'paid',
        createdAt: sql`now()`,
      },
    ])
    .returningAll()
    .execute()

  const transactionResponse = await services.transaction.getTransactionDetails(
    seller!.id,
    transaction!.id,
  )

  expect(transactionResponse).toStrictEqual({
    value: offer!.originalPrice,
    utm: {
      source: undefined,
      medium: undefined,
      campaign: undefined,
      term: undefined,
      content: undefined,
    },
    type: 'credit',
    status: 'paid',
    product: offer!.name,
    installments: 1,
    installmentValue: transaction!.amount / (transaction!.installments || 1),
    id: expect.any(String),
    history: transactionHistoriesPayload.map((history) => ({
      status: history.status,
      createdAt: history.createdAt,
    })),
    affiliation: undefined,
    coproductions: [],
    subscriptionId: null,
    clickmaxFee: offer!.originalPrice * 0.06,
    orderBumps: [],
    buyer: {
      name: buyer!.name,
      email: buyer!.email,
      document: buyer!.document,
      address: buyer!.address,
      telephone: buyer!.telephone,
    },
  })
})

test('Get transaction details by id', async () => {
  const services = (await testSetup('Get transaction details by id')).services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const refunded = !!(Math.random() > 0.7)
  const {
    offers: [offer],
    sellers: [seller],
    buyers: [buyer],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: refunded ? 'refunded' : 'paid',
        amount: originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    },
  })

  const transactionHistoriesPayload = [
    {
      transactionId: transaction!.id,
      status: 'pending',
    },
    {
      transactionId: transaction!.id,
      status: 'paid',
    },
  ]

  if (refunded) {
    transactionHistoriesPayload.push({
      transactionId: transaction!.id,
      status: 'refunded',
    })
  }

  await paymentsDb.insertInto('TransactionHistories').values(transactionHistoriesPayload).execute()

  const transactionResponse = await services.transaction.getTransactionDetailsById(transaction!.id)

  expect(transactionResponse).toStrictEqual({
    amount: transaction!.amount,
    type: transaction!.type,
    status: transaction!.status,
    createdAt: transaction!.createdAt,
    buyerEmail: buyer!.email,
    product: offer!.name,
    sellerName: seller!.statementDescriptor,
    sellerEmail: offer!.supportEmail || seller!.email,
    thumbnailImage: expect.any(String),
    coverImage: offer!.checkoutImages.cover.title ? expect.any(String) : undefined,
  })
})

test('Get boleto transaction details by id', async () => {
  const services = (await testSetup('Get boleto transaction details by id')).services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    offers: [offer],
    sellers: [seller],
    buyers: [buyer],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: originalPrice,
        type: 'boleto',
        details: {
          boletoUrl: 'http://boleto.com',
          barcode: '123456789',
        },
        orderBumpIds: [],
      },
    },
  })

  const transactionHistoriesPayload = [
    {
      transactionId: transaction!.id,
      status: 'pending',
    },
    {
      transactionId: transaction!.id,
      status: 'paid',
    },
  ]

  await paymentsDb.insertInto('TransactionHistories').values(transactionHistoriesPayload).execute()

  const transactionResponse = await services.transaction.getTransactionDetailsById(transaction!.id)

  expect(transactionResponse).toStrictEqual({
    amount: transaction!.amount,
    type: transaction!.type,
    status: transaction!.status,
    createdAt: transaction!.createdAt,
    buyerEmail: buyer!.email,
    product: offer!.name,
    sellerName: seller!.statementDescriptor,
    sellerEmail: offer!.supportEmail || seller!.email,
    thumbnailImage: expect.any(String),
    boletoUrl: 'http://boleto.com',
    barcode: '123456789',
    coverImage: offer!.checkoutImages.cover.title ? expect.any(String) : undefined,
  })
})

test('Get pix transaction details by id', async () => {
  const services = (await testSetup('Get pix transaction details by id')).services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    offers: [offer],
    sellers: [seller],
    buyers: [buyer],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: originalPrice,
        type: 'pix',
        details: {
          qrcodeUrl: 'http://qrcode.com',
          code: '123456789',
        },
        orderBumpIds: [],
      },
    },
  })

  const transactionHistoriesPayload = [
    {
      transactionId: transaction!.id,
      status: 'pending',
    },
    {
      transactionId: transaction!.id,
      status: 'paid',
    },
  ]

  await paymentsDb.insertInto('TransactionHistories').values(transactionHistoriesPayload).execute()

  const transactionResponse = await services.transaction.getTransactionDetailsById(transaction!.id)

  expect(transactionResponse).toStrictEqual({
    amount: transaction!.amount,
    type: transaction!.type,
    status: transaction!.status,
    createdAt: transaction!.createdAt,
    buyerEmail: buyer!.email,
    product: offer!.name,
    sellerName: seller!.statementDescriptor,
    sellerEmail: offer!.supportEmail || seller!.email,
    thumbnailImage: expect.any(String),
    qrcodeUrl: 'http://qrcode.com',
    code: '123456789',
    coverImage: offer!.checkoutImages.cover.title ? expect.any(String) : undefined,
  })
})

test('Update transaction status by external id', async () => {
  const dispatcherMock: Array<unknown> = []
  const setup = await testSetup('Update transaction status by external id', redisDb, queues)

  setup.eventDispatcher.dispatch = mockDispatcherLog(dispatcherMock)

  const services = setup.services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    project,
    offers: [offer],
    buyers: [buyer],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: 'pending',
        amount: originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    },
  })

  await paymentsDb
    .insertInto('TransactionHistories')
    .values({
      transactionId: transaction!.id,
      status: 'pending',
    })
    .execute()

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })
  const provider = new GatewayProviderMock()

  await services.transaction.updateTransactionStatusByExternalId(
    transaction!.externalId,
    'paid',
    provider,
    setup.logger,
  )

  const transactionResponse = await paymentsDb
    .selectFrom('Transactions')
    .select(['status'])
    .where('id', '=', transaction!.id)
    .executeTakeFirstOrThrow()

  expect(transactionResponse).toStrictEqual({
    status: 'paid',
  })

  const transactionHistoriesResponse = await paymentsDb
    .selectFrom('TransactionHistories')
    .select(['status'])
    .where('transactionId', '=', transaction!.id)
    .orderBy('status', 'desc')
    .execute()

  expect(transactionHistoriesResponse).toStrictEqual([
    {
      status: 'pending',
    },
    {
      status: 'paid',
    },
  ])

  expect(dispatcherMock[0]).toStrictEqual([
    'checkout.transaction.paid.v1',
    {
      buyerEmail: buyer!.email,
      buyerId: buyer!.id,
      buyerName: buyer!.name,
      offerId: offer!.id,
      ownerId: offer!.ownerId,
      projectId: project.id,
      transactionId: transaction!.id,
      type: 'credit',
      leadId,
      orderBumps: [],
    },
    {
      mode: 'realtime',
      logger: setup.logger,
    },
  ])
})

test('Update transaction status by external id', async () => {
  const dispatcherMock: Array<unknown> = []
  const setup = await testSetup('Update transaction status by external id', redisDb, queues)

  setup.eventDispatcher.dispatch = mockDispatcherLog(dispatcherMock)

  const services = setup.services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    project,
    offers: [offer],
    sellers: [seller],
    buyers: [buyer],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    },
  })

  await paymentsDb
    .insertInto('TransactionHistories')
    .values({
      transactionId: transaction!.id,
      status: 'paid',
    })
    .execute()

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })
  const provider = new GatewayProviderMock()

  await services.transaction.updateTransactionStatusByExternalId(
    transaction!.externalId,
    'canceled',
    provider,
    setup.logger,
  )

  const transactionResponse = await paymentsDb
    .selectFrom('Transactions')
    .select(['status'])
    .where('id', '=', transaction!.id)
    .executeTakeFirstOrThrow()

  expect(transactionResponse).toStrictEqual({
    status: 'canceled',
  })

  const transactionHistoriesResponse = await paymentsDb
    .selectFrom('TransactionHistories')
    .select(['status'])
    .where('transactionId', '=', transaction!.id)
    .orderBy('status', 'desc')
    .execute()

  expect(transactionHistoriesResponse).toStrictEqual([
    {
      status: 'paid',
    },
    {
      status: 'canceled',
    },
  ])

  expect(dispatcherMock[0]).toStrictEqual([
    'checkout.refund.requested.v1',
    {
      buyerId: buyer!.id,
      offerId: offer!.id,
      ownerId: seller!.id,
      projectId: project.id,
      transactionId: transaction!.id,
      leadId,
    },
    {
      logger: setup.logger,
      mode: 'realtime',
    },
  ])
})

test('Update transaction status by external id throws transaction not found', async () => {
  const dispatcherMock: Array<unknown> = []
  const setup = await testSetup(
    'Update transaction status by external id throws transaction not found',
  )

  const services = setup.services

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })
  const provider = new GatewayProviderMock()

  const createOrUpdate = async () =>
    await services.transaction.updateTransactionStatusByExternalId(
      randomUUID(),
      'canceled',
      provider,
      setup.logger,
    )

  await expect(createOrUpdate()).rejects.toThrow('Transaction not found')
  expect(dispatcherMock).toStrictEqual([])
})

test('Not update transaction status by external id when status is the same', async () => {
  const setup = await testSetup(
    'Not update transaction status by external id when status is the same',
    redisDb,
    queues,
  )

  const services = setup.services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    },
  })

  await paymentsDb
    .insertInto('TransactionHistories')
    .values([
      {
        transactionId: transaction!.id,
        status: 'pending',
      },
      {
        transactionId: transaction!.id,
        status: 'paid',
      },
    ])
    .execute()

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })
  const provider = new GatewayProviderMock()

  await services.transaction.updateTransactionStatusByExternalId(
    transaction!.externalId,
    'paid',
    provider,
    setup.logger,
  )

  const transactionResponse = await paymentsDb
    .selectFrom('Transactions')
    .select(['status'])
    .where('id', '=', transaction!.id)
    .executeTakeFirstOrThrow()

  expect(transactionResponse).toStrictEqual({
    status: 'paid',
  })

  const transactionHistoriesResponse = await paymentsDb
    .selectFrom('TransactionHistories')
    .select(['status'])
    .where('transactionId', '=', transaction!.id)
    .orderBy('status', 'desc')
    .execute()

  expect(transactionHistoriesResponse).toStrictEqual([
    {
      status: 'pending',
    },
    {
      status: 'paid',
    },
  ])
})

test('Get transaction details by buyer id', async () => {
  const services = (await testSetup('Get transaction details by buyer id')).services

  const originalPrice = Math.floor(Math.random() * 1000000)
  const {
    offers: [offer],
    buyers: [buyer],
    gatewayBuyerCards,
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    },
  })

  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]

  await paymentsDb
    .insertInto('TransactionHistories')
    .values([
      {
        transactionId: transaction!.id,
        status: 'pending',
      },
      {
        transactionId: transaction!.id,
        status: 'paid',
      },
    ])
    .execute()

  const transactions = await services.transaction.getTransactionDetailsByBuyerId(buyer!.id)

  expect(transactions).toStrictEqual([
    {
      id: expect.any(String),
      offerId: offer!.id,
      amount: offer!.originalPrice,
      cardId: gatewayBuyerCard!.id,
      cardBrand: gatewayBuyerCard!.brand,
      cardLastDigits: gatewayBuyerCard!.lastDigits,
      createdAt: expect.any(Date),
    },
  ])
})

test('Get transaction my sales', async () => {
  const services = (await testSetup('Get transaction my sales')).services

  const NUMBER_OF_BUYERS = 11
  const {
    buyers,
    gatewayBuyerCards,
    gatewayBuyers,
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    buyer: { number: NUMBER_OF_BUYERS },
  })

  for await (const buyer of buyers) {
    const gatewayBuyer = gatewayBuyers.find((gb) => gb.buyerId === buyer.id)
    const gatewayBuyerCard = gatewayBuyerCards[buyer.id]![0]
    const refunded = !!(Math.random() > 0.7)

    const transactionPayload = await transactionGenerator(
      offer!.id,
      gatewaySeller!.id,
      gatewayBuyer!.id,
      gatewayBuyerCard!.id,
      null,
      {
        externalId: randomUUID(),
        status: refunded ? 'refunded' : 'paid',
        amount: offer!.originalPrice,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    )

    const transactionHistoriesPayload = [
      {
        transactionId: transactionPayload.id,
        status: 'pending',
      },
      {
        transactionId: transactionPayload.id,
        status: 'paid',
      },
    ]

    if (refunded) {
      transactionHistoriesPayload.push({
        transactionId: transactionPayload.id,
        status: 'refunded',
      })
    }

    await paymentsDb
      .insertInto('TransactionHistories')
      .values(transactionHistoriesPayload)
      .execute()
  }

  const transactionResponse = await services.transaction.getTransactionsMySales(seller!.id, {
    page: 1,
    perPage: 10,
    transactionStatus: ['paid', 'refunded', 'canceled', 'failed', 'chargedBack', 'dispute'],
  })

  expect(transactionResponse.meta).toStrictEqual({
    countItens: 11,
    countPages: 2,
    perPage: 10,
  })

  expect(transactionResponse.aggregations).toMatchObject({
    totalSales: expect.any(Number),
    totalSalesNetValue: expect.any(Number),
    comissions: expect.any(Number),
    totalInterestValue: expect.any(Number),
    totalOrderBumps: {
      netValue: expect.any(Number),
      percentage: expect.any(Number),
      value: expect.any(Number),
    },
    totalNumberOfSales: expect.any(Number),
  })

  expect(transactionResponse.data[0]).toMatchObject({
    shortenCode: expect.any(String),
    code: expect.any(String),
    offer: expect.any(String),
    buyer: expect.any(Object),
    createdAt: expect.any(Date),
    offerTypeIsRecurrent: expect.any(Boolean),
    paymentMethod: expect.any(String),
    saleValue: expect.any(Number),
    commission: expect.any(Number),
    mainOfferNetValue: expect.any(Number),
    status: expect.any(String),
    utms: {
      utmCampaign: undefined,
      utmContent: undefined,
      utmMedium: undefined,
      utmSource: undefined,
      utmTerm: undefined,
    },
    gateway: expect.any(String),
  })
})

test('Get transaction my sales when doesnt have', async () => {
  const services = (await testSetup('Get transaction my sales when doesnt have')).services

  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
  })

  const transactionResponse = await services.transaction.getTransactionsMySales(seller!.id, {
    page: 1,
    perPage: 10,
  })

  expect(transactionResponse.meta).toStrictEqual({
    countItens: 0,
    countPages: 0,
    perPage: 10,
  })

  expect(transactionResponse.aggregations).toStrictEqual({
    totalSales: 0,
    totalNumberOfSales: 0,
    comissions: 0,
    totalInterestValue: 0,
    totalOrderBumps: {
      netValue: 0,
      percentage: 0,
      value: 0,
    },
    totalSalesNetValue: 0,
  })

  expect(transactionResponse.data[0]).toBeUndefined()
})

test('Get sale details', async () => {
  const { services } = await testSetup('Get sale details')

  const provider = new GatewayProviderMock()
  const {
    offers: [offer],
    sellers: [seller],
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice: 10000, limitToRefund: 7 } },
  })

  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
  const cardExternalId = randomUUID()

  const transactionResponse = await services.transaction.createTransaction(
    provider,
    {
      offerId: offer!.id,
      sellerId: seller!.id,
      gatewayId: seedIoPayGatewayId,
      amount: offer!.originalPrice,
      gatewayBuyerId: gatewayBuyer!.id,
      buyerExternalId: gatewayBuyer!.externalId,
      cardExternalId,
      cardId: gatewayBuyerCard!.id,
      installments: 1,
      type: 'credit',
      orderBumpIds: [],
    },
    [],
    [],
  )

  const transaction = await paymentsDb
    .selectFrom('Transactions')
    .where('id', '=', transactionResponse.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  const transactionHistory = await paymentsDb
    .selectFrom('TransactionHistories')
    .where('transactionId', '=', transaction.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  const saleDetailsResponse = await services.transaction.getSaleDetails(seller!.id, transaction.id)

  expect(saleDetailsResponse).toMatchObject({
    code: transaction.id,
    shortenCode: expect.any(String),
    status: 'paid',
    details: {
      currency: expect.stringMatching(/^(BRL|EUR|USD)$/),
      createdAt: transaction.createdAt,
      cancelledAt: undefined,
      approvedAt: transactionHistory.createdAt,
    },
    product: {
      name: expect.any(String),
      offer: offer!.name,
      price: 10000,
      offerTypeIsRecurrent: offer!.isRecurrent,
      approvalDate: transactionHistory.createdAt,
      lastPaymentDate: transactionHistory.createdAt,
      dueDay: undefined,
      producer: expect.any(String),
    },
    payment: {
      method: 'credit',
      offerPrice: 10000,
      installments: 1,
      installmentValue: 10000,
      interest: 0,
      totalPaidByBuyer: 10000,
      baseValueForCommission: 10000,
      clickmaxFee: 600,
      extraServices: undefined,
      membershipFee: 0,
      yourCommission: 9400,
    },
    warranty: {
      approvalDate: expect.any(Date),
      warrantyPeriodDays: expect.any(Number),
      warrantyStatus: expect.any(String),
    },
    gateway: expect.any(String),
  })
})
