import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { AffiliateSplitSchema } from '@clickmax/models/payments'
import { ProductsOfferPaymentMethodSchema } from '@clickmax/models/products'
import type { FastifyInstance } from 'fastify'
import { beforeAll, expect, test, vi } from 'vitest'
import * as getGatewayProvider from '../../gateways/providers/factory.js'
import { DEFAULT_SPLIT_PERCENTAGE, defaultCurrency } from '../../util/configs.js'
import { Env } from '../../util/environment.js'
import { apiDb, paymentsDb, productsDb, redisDb } from '../../util/test/databases.js'
import { mockDispatcherLog } from '../../util/test/dispatcherMocks.js'
import { fetch } from '../../util/test/fetchMocks.js'
import {
  GatewayProviderMock,
  seedIoPayGatewayApiUrl,
  seedIoPayGatewayId,
  seedIoPayGatewayName,
} from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { queues } from '../../util/test/queues.js'
import { testSetup } from '../../util/test/setup.js'
import { FirstOrCreateRecurrence } from '../models.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let subscriptionGenerator: typeof mocks.subscriptionGenerator
let transactionGenerator: typeof mocks.transactionGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  subscriptionGenerator = mocks.subscriptionGenerator
  transactionGenerator = mocks.transactionGenerator
})

test('First or create recurrence', async () => {
  const services = (await testSetup('First or create recurrence')).services

  const {
    offers: [offer],
    sellers: [seller],
  } = await mockBaseGenerator({ gateway: { options: { id: seedIoPayGatewayId } } })

  const recurrencePayload = mockSchema(FirstOrCreateRecurrence, {
    offerId: offer!.id,
    sellerId: seller!.id,
    deletedAt: null,
  })

  const ids = []
  for await (const _ of [0, 1]) {
    const recurrence = await services.subscription.firstOrCreateRecurrence(recurrencePayload)

    expect(recurrence).toStrictEqual({
      ...recurrencePayload,
      id: expect.any(String),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })

    ids.push(recurrence.id)
  }

  expect(ids[0]).toStrictEqual(ids[1])
})

test('First or create gateway recurrence', async () => {
  const services = (await testSetup('First or create gateway recurrence')).services
  const provider = new GatewayProviderMock()

  const {
    offers: [offer],
    sellers: [seller],
  } = await mockBaseGenerator({ gateway: { options: { id: seedIoPayGatewayId } } })

  const recurrencePayload = mockSchema(FirstOrCreateRecurrence, {
    offerId: offer!.id,
    sellerId: seller!.id,
    deletedAt: null,
  })

  const ids = []
  for await (const _ of [0, 1]) {
    const recurrence = await paymentsDb.transaction().execute(async (trx) => {
      return await services.subscription.firstOrCreateGatewayRecurrence(
        provider,
        recurrencePayload,
        'name',
        'description',
        seedIoPayGatewayId,
        trx,
      )
    })

    expect(recurrence).toStrictEqual({
      id: expect.any(String),
      status: 'active',
      gatewayId: seedIoPayGatewayId,
      recurrenceId: expect.any(String),
      externalId: expect.any(String),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })

    ids.push(recurrence.id)
  }

  expect(ids[0]).toStrictEqual(ids[1])

  expect(provider.calls).toStrictEqual([{ createRecurrencePlan: expect.anything() }])
})

test('Get subscription details', async () => {
  const services = (await testSetup('Get subscription details')).services

  const {
    subscriptions: [subscriptionPayload],
    buyers: [buyer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { trackingId: null } },
  })

  const subscription = await services.subscription.getSubscriptionDetails(subscriptionPayload!.id)
  expect(subscription).toEqual({
    subscription: {
      id: expect.any(String),
      shortenCode: expect.any(String),
      plan: expect.any(String),
      price: expect.any(Number),
      frequency: expect.any(String),
      ltv: expect.any(Number),
      purchasesCount: expect.any(Number),
      status: expect.any(String),
      activationDate: expect.any(Date),
      dueDay: expect.any(Number),
      lastPurchase: null,
      nextPurchase: expect.any(Date),
      cancelledAt: null,
    },
    buyer: {
      leadId: buyer!.leadId || null,
      name: expect.any(String),
      email: expect.any(String),
      telephone: expect.any(Object),
      document: expect.any(String),
      birthDate: null,
    },
    purchases: [],
  })
})

test('Get subscriptions with offers', async () => {
  const services = (await testSetup('Get subscriptions with offers')).services

  const NUMBER_OF_BUYERS = 11
  const {
    buyers,
    gatewayBuyers,
    recurrences,
    gatewayBuyerCards,
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
    offers: [offer],
  } = await mockBaseGenerator({
    buyer: { number: NUMBER_OF_BUYERS },
    gateway: { options: { id: seedIoPayGatewayId } },
    recurrence: { generate: true },
    gatewayBuyerCard: { generate: true },
  })

  const gatewayRecurrence = recurrences[offer!.id]!.gatewayRecurrences[0]

  for await (const buyer of buyers) {
    const gatewayBuyer = gatewayBuyers.find((gb) => gb.buyerId === buyer.id)
    const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
    const refunded = !!(Math.random() > 0.7)
    const subscription = await subscriptionGenerator(
      gatewayRecurrence!.id,
      gatewayBuyer!.id,
      gatewayBuyerCard!.id,
      { status: refunded ? 'canceled' : 'active' },
    )
    const transaction = await transactionGenerator(
      offer!.id,
      gatewaySeller!.id,
      gatewayBuyer!.id,
      gatewayBuyerCard!.id,
      subscription.id,
      {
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

  const subscriptionResponse = await services.subscription.getSubscriptionsWithOffers(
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
  )

  expect(subscriptionResponse.meta).toStrictEqual({
    countItens: 11,
    countPages: 2,
    perPage: 10,
  })
  expect(subscriptionResponse.meta).toStrictEqual({
    countItens: 11,
    countPages: 2,
    perPage: 10,
  })
  expect(subscriptionResponse.data[0]).toStrictEqual({
    id: expect.any(String),
    name: expect.any(String),
    email: expect.any(String),
    status: expect.any(String),
    gateway: seedIoPayGatewayName,
    gracePeriod: expect.any(Number),
    lastTransaction: expect.any(Date),
    product: expect.any(String),
    value: expect.any(Number),
    affiliation: expect.any(Array),
    clickmaxFee: expect.any(Number),
    coproductions: expect.any(Array),
    offerId: expect.any(String),
    total: expect.any(String),
    nextDueDate: expect.any(Date),
    createdAt: expect.any(Date),
  })
})

test('Create subscription', async () => {
  const services = (await testSetup('Create subscription')).services
  const provider = new GatewayProviderMock()

  const {
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
    sellers: [seller],
    offers: [offer],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
  })

  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
  const recurrencePayload = mockSchema(FirstOrCreateRecurrence, {
    offerId: offer!.id,
    sellerId: seller!.id,
    deletedAt: null,
  })
  const recurrence = await services.subscription.createSubscription(
    provider,
    recurrencePayload,
    offer!,
    {
      cardId: gatewayBuyerCard!.id,
      customerExternalId: buyer!.id,
      cardExternalId: gatewayBuyerCard!.externalId,
      gatewayId: seedIoPayGatewayId,
      gatewayBuyerId: gatewayBuyer!.id,
      trackingId: undefined,
    },
    [],
  )

  expect(recurrence).toStrictEqual({
    id: expect.any(String),
    status: 'completed',
    type: 'subscription',
  })

  const subscription = await paymentsDb
    .selectFrom('Subscriptions')
    .selectAll()
    .where('Subscriptions.gatewayBuyerId', '=', gatewayBuyer!.id)
    .executeTakeFirstOrThrow()

  expect(subscription).toStrictEqual({
    id: expect.any(String),
    status: 'completed',
    externalId: expect.any(String),
    gatewayRecurrenceId: expect.any(String),
    gatewayBuyerId: gatewayBuyer!.id,
    gatewayBuyerCardId: gatewayBuyerCard!.id,
    reason: null,
    trackingId: null,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })

  expect(provider.calls).toStrictEqual([
    { createRecurrencePlan: expect.anything() },
    { createRecurrenceSubscription: expect.anything() },
  ])
})

test('Update subscription status by external id to canceled', async () => {
  const dispatcherMock: Array<unknown> = []
  const setup = await testSetup(
    'Update subscription status by external id to canceled',
    redisDb,
    queues!,
  )

  setup.eventDispatcher.dispatch = mockDispatcherLog(dispatcherMock)

  const services = setup.services

  const {
    offers: [offer],
    buyers: [buyer],
    sellers: [seller],
    project,
    subscriptions: [subscriptionPayload],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { trackingId: null } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
          credit: { active: true, installments: 10 },
        }),
        isRecurrent: false,
        additionalInfo: {
          plan: {
            type: 'addon',
            items: { whatsapp_instances: 1 },
            feature: 'whatsapp',
            priority: 0,
            withTrial: false,
            recurrence: 1,
          },
        },
      },
    },
  })

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })

  await services.subscription.updateSubscriptionStatusByExternalId(
    subscriptionPayload!.externalId,
    'canceled',
    setup.logger,
  )

  const subscription = await paymentsDb
    .selectFrom('Subscriptions')
    .select(['externalId', 'status'])
    .where('Subscriptions.id', '=', subscriptionPayload!.id)
    .executeTakeFirstOrThrow()

  expect(subscription).toStrictEqual({
    status: 'canceled',
    externalId: subscriptionPayload!.externalId,
  })

  expect(dispatcherMock[0]).toStrictEqual([
    'checkout.subscription.canceled.v1',
    {
      buyerId: buyer!.id,
      offerId: offer!.id,
      ownerId: seller!.id,
      projectId: project.id,
      subscriptionId: subscriptionPayload!.id,
      leadId,
    },
    { logger: setup.logger, mode: 'realtime' },
  ])
  expect(dispatcherMock[1]).toStrictEqual([
    'hermes.send.template.email.v1',
    {
      to: buyer!.email,
      template: {
        alias: 'cm-canceled-subscription-template',
        model: {
          email: buyer!.email,
          linkSeeDetails: new URL('/-/settings/profile/plans', Env.VITE_USER_BASE_URL).toString(),
        },
      },
    },
    { logger: setup.logger, mode: 'realtime' },
  ])
  expect(dispatcherMock[2]).toStrictEqual([
    'hermes.whatsapp.unregister.instance.v1',
    { ownerId: buyer!.id },
    { logger: setup.logger, mode: 'realtime' },
  ])
})

test('Update subscription status by external id to active', async () => {
  const dispatcherMock: Array<unknown> = []
  const setup = await testSetup(
    'Update subscription status by external id to active',
    redisDb,
    queues!,
  )

  setup.eventDispatcher.dispatch = mockDispatcherLog(dispatcherMock)

  const services = setup.services

  const {
    buyers: [buyer],
    subscriptions: [subscriptionPayload],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { status: 'canceled', trackingId: null } },
    offer: {
      options: {
        originalPrice: Math.floor(Math.random() * 1000000),
        newPrice: null,
        paymentMethods: mockSchema(ProductsOfferPaymentMethodSchema.anyOf[0], {
          credit: { active: true, installments: 10 },
        }),
        isRecurrent: false,
        additionalInfo: {
          plan: {
            type: 'addon',
            items: { whatsapp_instances: 1 },
            feature: 'whatsapp',
            priority: 0,
            withTrial: false,
            recurrence: 1,
          },
        },
      },
    },
  })

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })

  await services.subscription.updateSubscriptionStatusByExternalId(
    subscriptionPayload!.externalId,
    'active',
    setup.logger,
  )

  const subscription = await paymentsDb
    .selectFrom('Subscriptions')
    .select(['externalId', 'status'])
    .where('Subscriptions.id', '=', subscriptionPayload!.id)
    .executeTakeFirstOrThrow()

  expect(subscription).toStrictEqual({
    status: 'active',
    externalId: subscriptionPayload!.externalId,
  })

  expect(dispatcherMock).toStrictEqual([
    [
      'hermes.whatsapp.register.instance.v1',
      { ownerId: buyer!.id },
      { logger: setup.logger, mode: 'realtime' },
    ],
  ])
})

test('Update subscription status by external', async () => {
  const dispatcherMock: Array<unknown> = []
  const setup = await testSetup('Update subscription status by external', redisDb, queues!)

  const services = setup.services

  const {
    subscriptions: [subscriptionPayload],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { status: 'canceled', trackingId: null } },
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

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })

  await services.subscription.updateSubscriptionStatusByExternalId(
    subscriptionPayload!.externalId,
    'active',
    setup.logger,
  )

  const subscription = await paymentsDb
    .selectFrom('Subscriptions')
    .select(['externalId', 'status'])
    .where('Subscriptions.id', '=', subscriptionPayload!.id)
    .executeTakeFirstOrThrow()

  expect(subscription).toStrictEqual({
    status: 'active',
    externalId: subscriptionPayload!.externalId,
  })

  expect(dispatcherMock).toStrictEqual([])
})

test('Get subscriptions by buyer id', async () => {
  const services = (await testSetup('Get subscriptions by buyer id')).services

  const NUMBER_OF_SUBSCRIPTIONS = 3
  const {
    offers: [offer],
    buyers: [buyer],
    recurrences,
    subscriptions,
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: {
      generate: true,
      options: { status: 'active', trackingId: null, reason: null },
      number: NUMBER_OF_SUBSCRIPTIONS,
    },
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

  const recurrence = recurrences[offer!.id]!.recurrences[0]
  const gatewayRecurrence = recurrences[offer!.id]!.gatewayRecurrences[0]
  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
  const subscriptionsResponse = await services.subscription.getSubscriptionsByBuyerId(buyer!.id)

  for (const subscriptionResponse of subscriptionsResponse) {
    const subscription = subscriptions.find((s) => s.id === subscriptionResponse.id)
    expect(subscriptionResponse).toStrictEqual({
      id: subscription!.id,
      externalId: gatewayRecurrence!.externalId,
      reason: subscription!.reason,
      offerId: offer!.id,
      gracePeriod: recurrence!.gracePeriod,
      amount: recurrence!.amount,
      frequency: recurrence!.frequency,
      gatewayName: seedIoPayGatewayName,
      gatewayId: seedIoPayGatewayId,
      gatewayEndpointUrl: seedIoPayGatewayApiUrl,
      cardId: gatewayBuyerCard!.id,
      cardBrand: gatewayBuyerCard!.brand,
      cardLastDigits: gatewayBuyerCard!.lastDigits,
      createdAt: expect.any(Date),
      subscriptionExternalId: subscription!.externalId,
    })
  }
})

test('Create invoice by external id', async () => {
  const setup = await testSetup('Create invoice by external id', redisDb)
  const services = setup.services

  const invoiceId = randomUUID()
  const transactionId = randomUUID()
  const transactions = [randomUUID(), transactionId]

  const {
    gatewaySellers: [gatewaySeller],
    subscriptions: [subscription],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: {
      generate: true,
      options: { status: 'active', trackingId: null, externalId: randomUUID() },
    },
  })

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions,
      }
    },
  })
  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(async () => provider)

  const invoicePayload = {
    subscriptionId: subscription!.externalId,
    invoiceId,
    status: 'failed',
  }

  await services.subscription.createOrUpdateInvoiceByExternalId(
    invoicePayload.subscriptionId,
    invoicePayload.invoiceId,
    invoicePayload.status,
    provider,
    setup.logger,
  )

  const transaction = await paymentsDb
    .selectFrom('Transactions')
    .select(['status', 'externalId'])
    .where('Transactions.subscriptionId', '=', subscription!.id)
    .executeTakeFirstOrThrow()

  expect(transaction).toStrictEqual({
    status: invoicePayload.status,
    externalId:
      transactions.length > 0 ? transactions[transactions.length - 1]! : invoicePayload.invoiceId,
  })

  expect(provider.calls).toStrictEqual([
    {
      getInvoiceDetails: {
        invoiceId: invoicePayload.invoiceId,
      },
    },
    {
      getInvoiceDetails: {
        invoiceId: invoicePayload.invoiceId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: DEFAULT_SPLIT_PERCENTAGE,
        sellerId: gatewaySeller!.externalId,
        transactionId,
      },
    },
  ])
})

test('Create invoice by external id with affiliation', async () => {
  const setup = await testSetup('Create invoice by external id with affiliation', redisDb)

  const services = setup.services

  const invoiceId = randomUUID()
  const transactionId = randomUUID()
  const transactions = [randomUUID(), transactionId]

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions,
      }
    },
  })
  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(async () => provider)

  const {
    gatewaySellers: [gatewaySeller],
    affiliateGatewaySellers: [affiliateGatewaySeller],
    subscriptions: [subscription],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    affiliate: { generate: true },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { status: 'active', trackingId: null } },
  })

  const affiliateSplitPayload = mockSchema(AffiliateSplitSchema, {
    subscriptionId: subscription!.id,
    gatewaySellerId: affiliateGatewaySeller!.id,
    commission: 10,
    transactionId: null,
  })
  await paymentsDb.insertInto('AffiliateSplits').values(affiliateSplitPayload).execute()

  const invoicePayload = {
    subscriptionId: subscription!.externalId,
    invoiceId,
    status: 'failed',
  }

  await services.subscription.createOrUpdateInvoiceByExternalId(
    invoicePayload.subscriptionId,
    invoicePayload.invoiceId,
    invoicePayload.status,
    provider,
    setup.logger,
  )

  const transaction = await paymentsDb
    .selectFrom('Transactions')
    .select(['status', 'externalId'])
    .where('Transactions.subscriptionId', '=', subscription!.id)
    .executeTakeFirstOrThrow()

  expect(transaction).toStrictEqual({
    status: invoicePayload.status,
    externalId:
      transactions.length > 0 ? transactions[transactions.length - 1]! : invoicePayload.invoiceId,
  })

  const amount = defaultCurrency(DEFAULT_SPLIT_PERCENTAGE)

  expect(provider.calls).toStrictEqual([
    {
      getInvoiceDetails: {
        invoiceId: invoicePayload.invoiceId,
      },
    },
    {
      getInvoiceDetails: {
        invoiceId: invoicePayload.invoiceId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: amount.multiply(90).value,
        sellerId: gatewaySeller!.externalId,
        transactionId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: amount.multiply(10).value,
        sellerId: affiliateGatewaySeller!.externalId,
        transactionId,
      },
    },
  ])
})

test('Update invoice by external id', async () => {
  const setup = await testSetup('Update invoice by external id', redisDb, queues)

  const services = setup.services

  const {
    gatewayBuyerCards,
    buyers: [buyer],
    offers: [offer],
    gatewaySellers: [gatewaySeller],
    gatewayBuyers: [gatewayBuyer],
    subscriptions: [subscription],
  } = await mockBaseGenerator({
    affiliate: { generate: true },
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    subscription: { generate: true, options: { status: 'active', trackingId: null } },
  })

  const invoiceId = randomUUID()
  const transactionId = randomUUID()

  const invoicePayload = {
    subscriptionId: subscription!.externalId,
    invoiceId,
    status: 'paid',
  }

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions: [randomUUID(), transactionId],
      }
    },
  })

  await transactionGenerator(
    offer!.id,
    gatewaySeller!.id,
    gatewayBuyer!.id,
    gatewayBuyerCards[buyer!.id]![0]!.id,
    subscription!.id,
    {
      status: 'failed',
      type: 'credit',
      externalId: invoicePayload.invoiceId,
      orderBumpIds: [],
    },
  )

  await services.subscription.createOrUpdateInvoiceByExternalId(
    invoicePayload.subscriptionId,
    invoicePayload.invoiceId,
    invoicePayload.status,
    provider,
    setup.logger,
  )

  const transaction = await paymentsDb
    .selectFrom('Transactions')
    .select(['status', 'externalId'])
    .where('Transactions.subscriptionId', '=', subscription!.id)
    .executeTakeFirstOrThrow()

  expect(transaction).toStrictEqual({
    status: invoicePayload.status,
    externalId: invoicePayload.invoiceId,
  })
})

test('Create or update invoice by external id throws subscription not found', async () => {
  const setup = await testSetup(
    'Create or update invoice by external id throws subscription not found',
  )

  const services = setup.services

  const createOrUpdate = async () =>
    await services.subscription.createOrUpdateInvoiceByExternalId(
      randomUUID(),
      randomUUID(),
      'paid',
      new GatewayProviderMock(),
      setup.logger,
    )

  await expect(createOrUpdate()).rejects.toThrow('no result')
})

test('Update subscription by id', async () => {
  const dispatcherMock = []
  let mockPayload: unknown
  const provider = new GatewayProviderMock({
    updateRecurrenceSubscription: (payload) => {
      mockPayload = payload
    },
  })
  const NUMBER_OF_GATEWAY_BUYER_CARDS = 2
  const setup = await testSetup('Update subscription by id')
  const services = setup.services
  const {
    buyers: [buyer],
    subscriptions: [subscriptionPayload],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true, number: NUMBER_OF_GATEWAY_BUYER_CARDS },
    subscription: { generate: true, options: { status: 'active', trackingId: null } },
  })
  const gatewayBuyerCardsPayload = gatewayBuyerCards[buyer!.id]!

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })

  await services.subscription.updateSubscriptionById(
    provider,
    buyer!.id,
    subscriptionPayload!.id,
    gatewayBuyerCardsPayload[1]!.id,
    {
      dispatch: (...params: Array<unknown>) => dispatcherMock.push(params),
    } as unknown as FastifyInstance['dispatcher'],
    setup.logger,
  )

  expect(provider.calls).toStrictEqual([{ updateRecurrenceSubscription: expect.anything() }])
  expect(mockPayload).toStrictEqual({
    subscriptionId: subscriptionPayload!.externalId,
    cardId: gatewayBuyerCardsPayload[1]!.externalId,
  })

  const subscription = await paymentsDb
    .selectFrom('Subscriptions')
    .select(['Subscriptions.externalId', 'Subscriptions.gatewayBuyerCardId'])
    .where('Subscriptions.id', '=', subscriptionPayload!.id)
    .executeTakeFirstOrThrow()

  expect(subscription).toStrictEqual({
    externalId: subscriptionPayload!.externalId,
    gatewayBuyerCardId: gatewayBuyerCardsPayload[1]!.id,
  })
})

test('Update subscription by id throws buyer not found', async () => {
  const dispatcherMock = []
  const provider = new GatewayProviderMock({})
  const setup = await testSetup('Update subscription by id throws buyer not found')
  const services = setup.services

  const crmUrl = Env.CLICKMAX_CRM_BASE_URL
  const leadId = '00000000-0000-0000-0000-000000000000' // TODO: fix mock
  fetch.mockReturnValueOncePostRoute(`${crmUrl}/lead/internal`, { leadId })

  const createOrUpdate = async () =>
    await services.subscription.updateSubscriptionById(
      provider,
      randomUUID(),
      randomUUID(),
      randomUUID(),
      {
        dispatch: (...params: Array<unknown>) => dispatcherMock.push(params),
      } as unknown as FastifyInstance['dispatcher'],
      setup.logger,
    )

  await expect(createOrUpdate()).rejects.toThrow('no result')
})
