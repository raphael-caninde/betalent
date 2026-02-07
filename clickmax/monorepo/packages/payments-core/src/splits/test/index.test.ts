import { randomUUID } from 'node:crypto'
import { beforeAll, expect, test, vi } from 'vitest'
import * as getGatewayProvider from '../../gateways/providers/factory.js'
import { DEFAULT_SPLIT_PERCENTAGE, defaultCurrency, defaultPercentage } from '../../util/configs.js'
import { Env } from '../../util/environment.js'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import {
  GatewayProviderMock,
  seedIoPayGatewayApiUrl,
  seedIoPayGatewayId,
  seedIoPayGatewayName,
} from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let gatewaySellerGenerator: typeof mocks.gatewaySellerGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  gatewaySellerGenerator = mocks.gatewaySellerGenerator
})

test('generate transaction split rules for the clickmax seller', async () => {
  const services = (await testSetup('Generate transaction split rules for the clickmax seller'))
    .services
  const sellerId = Env.CLICKMAX_IOPAY_SELLER_ID

  const split = services.split.generateTransactionSplitRules(
    [{ offerId: randomUUID(), newPrice: null, originalPrice: 1_000_00 }],
    sellerId,
    [],
  )

  expect(split).toStrictEqual([])
})

test('generate transaction split rules for the clickmax seller - with order bump', async () => {
  const services = (
    await testSetup('Generate transaction split rules for the clickmax seller - with order bump')
  ).services

  const sellerId = Env.CLICKMAX_IOPAY_SELLER_ID

  const split = services.split.generateTransactionSplitRules(
    [
      { offerId: randomUUID(), newPrice: null, originalPrice: 1_000_00 },
      { offerId: randomUUID(), newPrice: null, originalPrice: 2_000_00 },
    ],
    sellerId,
    [],
  )

  expect(split).toStrictEqual([])
})

test('generate transaction split rules for some seller', async () => {
  const services = (await testSetup('Generate transaction split rules for some seller')).services

  const sellerId = randomUUID()

  const split = services.split.generateTransactionSplitRules(
    [{ offerId: randomUUID(), newPrice: null, originalPrice: 1_000_00 }],
    sellerId,
    [],
  )

  expect(split).toStrictEqual([
    {
      sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 940_00,
      type: 'seller',
    },
  ])
})

test('generate transaction split rules for some seller - with order bump', async () => {
  const services = (
    await testSetup('Generate transaction split rules for some seller - with order bump')
  ).services

  const sellerId = randomUUID()

  const split = services.split.generateTransactionSplitRules(
    [
      { offerId: randomUUID(), newPrice: null, originalPrice: 1_000_00 },
      { offerId: randomUUID(), newPrice: null, originalPrice: 1_000_00 },
    ],
    sellerId,
    [],
  )

  expect(split).toStrictEqual([
    {
      sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 1_880_00,
      type: 'seller',
    },
  ])
})

test('generate transaction split rules for some seller with affiliation', async () => {
  const services = (
    await testSetup('Generate transaction split rules for some seller with affiliation')
  ).services

  const affiliateSellerExternalId = randomUUID()
  const affiliateSellerId = randomUUID()
  const commission = 30
  const newPrice = null
  const offerId = randomUUID()
  const originalPrice = 1_000_00
  const sellerId = randomUUID()

  const split = services.split.generateTransactionSplitRules(
    [{ offerId, newPrice, originalPrice }],
    sellerId,
    [],
    {
      sellerExternalId: affiliateSellerExternalId,
      gatewaySellerId: affiliateSellerId,
      offers: [
        {
          offerId,
          commission,
          newPrice,
          originalPrice,
        },
      ],
    },
  )

  expect(split).toStrictEqual([
    {
      sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 658_00,
      type: 'seller',
    },
    {
      sellerId: affiliateSellerExternalId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 282_00,
      type: 'affiliation',
    },
  ])
})

test('generate transaction split rules for some seller with affiliation - with order bump', async () => {
  const services = (
    await testSetup(
      'Generate transaction split rules for some seller with affiliation - with order bump',
    )
  ).services

  const affiliateSellerExternalId = randomUUID()
  const affiliateSellerId = randomUUID()
  const commission1 = 30
  const commission2 = 40
  const newPrice = null
  const offerId1 = randomUUID()
  const offerId2 = randomUUID()
  const originalPrice1 = 1_000_00
  const originalPrice2 = 2_000_00
  const sellerId = randomUUID()

  const split = services.split.generateTransactionSplitRules(
    [
      { offerId: offerId1, newPrice, originalPrice: originalPrice1 },
      { offerId: offerId2, newPrice, originalPrice: originalPrice2 },
    ],
    sellerId,
    [],
    {
      sellerExternalId: affiliateSellerExternalId,
      gatewaySellerId: affiliateSellerId,
      offers: [
        {
          offerId: offerId1,
          commission: commission1,
          newPrice,
          originalPrice: originalPrice1,
        },
        {
          offerId: offerId2,
          commission: commission2,
          newPrice,
          originalPrice: originalPrice2,
        },
      ],
    },
  )

  expect(split).toStrictEqual([
    {
      sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 1_786_00,
      type: 'seller',
    },
    {
      sellerId: affiliateSellerExternalId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 1_034_00,
      type: 'affiliation',
    },
  ])
})

test('generate transaction split rules with coproduction', async () => {
  const services = (await testSetup('Generate transaction split rules with coproduction')).services

  const commission1 = 30
  const commission2 = 40
  const sellerId = randomUUID()
  const coproducerSellerExternalId1 = randomUUID()
  const coproducerSellerExternalId2 = randomUUID()
  const coproducerSellerId1 = randomUUID()
  const coproducerSellerId2 = randomUUID()
  const newPrice = null
  const offerId = randomUUID()
  const originalPrice = 1_000_00
  const offerPayload = { offerId, newPrice, originalPrice }

  const split = services.split.generateTransactionSplitRules([offerPayload], sellerId, [
    {
      sellerExternalId: coproducerSellerExternalId1,
      gatewaySellerId: coproducerSellerId1,
      offers: [{ ...offerPayload, commission: commission1 }],
    },
    {
      sellerExternalId: coproducerSellerExternalId2,
      gatewaySellerId: coproducerSellerId2,
      offers: [{ ...offerPayload, commission: commission2 }],
    },
  ])

  const total = split
    .reduce((acc, { splitValue }) => acc.add(splitValue), defaultCurrency(0))
    .add(defaultCurrency(originalPrice).multiply(0.06))

  expect(total).toStrictEqual(defaultCurrency(originalPrice))

  expect(split).toStrictEqual([
    {
      sellerId: sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 282_00,
      type: 'seller',
    },
    {
      sellerId: coproducerSellerExternalId1,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 282_00,
      type: 'coproduction',
    },
    {
      sellerId: coproducerSellerExternalId2,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 376_00,
      type: 'coproduction',
    },
  ])
})

test('generate transaction split rules with coproduction - with order bump', async () => {
  const services = (
    await testSetup('Generate transaction split rules with coproduction - with order bump')
  ).services

  const commission1 = 30
  const commission2 = 40
  const sellerId = randomUUID()
  const coproducerSellerExternalId1 = randomUUID()
  const coproducerSellerExternalId2 = randomUUID()
  const coproducerSellerId1 = randomUUID()
  const coproducerSellerId2 = randomUUID()
  const newPrice = null
  const offerId1 = randomUUID()
  const offerId2 = randomUUID()
  const originalPrice1 = 1_000_00
  const originalPrice2 = 2_000_00
  const offerPayload1 = { offerId: offerId1, newPrice, originalPrice: originalPrice1 }
  const offerPayload2 = { offerId: offerId2, newPrice, originalPrice: originalPrice2 }

  const split = services.split.generateTransactionSplitRules(
    [offerPayload1, offerPayload2],
    sellerId,
    [
      {
        sellerExternalId: coproducerSellerExternalId1,
        gatewaySellerId: coproducerSellerId1,
        offers: [
          { ...offerPayload1, commission: commission1 },
          { ...offerPayload2, commission: commission1 },
        ],
      },
      {
        sellerExternalId: coproducerSellerExternalId2,
        gatewaySellerId: coproducerSellerId2,
        offers: [
          { ...offerPayload1, commission: commission2 },
          { ...offerPayload2, commission: commission2 },
        ],
      },
    ],
  )

  const total = split
    .reduce((acc, { splitValue }) => acc.add(splitValue), defaultCurrency(0))
    .add(defaultCurrency(originalPrice1 + originalPrice2).multiply(0.06))

  expect(total).toStrictEqual(defaultCurrency(originalPrice1 + originalPrice2))

  expect(split).toStrictEqual([
    {
      sellerId: sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 846_00,
      type: 'seller',
    },
    {
      sellerId: coproducerSellerExternalId1,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 846_00,
      type: 'coproduction',
    },
    {
      sellerId: coproducerSellerExternalId2,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 1128_00,
      type: 'coproduction',
    },
  ])
})

test('generate transaction split rules with coproduction and affiliation', async () => {
  const services = (
    await testSetup('Generate transaction split rules with coproduction and affiliation')
  ).services

  const affiliateSellerExternalId = randomUUID()
  const affiliateSellerId = randomUUID()
  const commissionAffiliate = 15
  const commissionCoproducer1 = 30
  const commissionCoproducer2 = 25
  const coproducerSellerExternalId1 = randomUUID()
  const coproducerSellerExternalId2 = randomUUID()
  const coproducerSellerId1 = randomUUID()
  const coproducerSellerId2 = randomUUID()
  const newPrice = null
  const offerId = randomUUID()
  const originalPrice = 1_000_00
  const offerPayload = { offerId, newPrice, originalPrice }
  const sellerId = randomUUID()

  const split = services.split.generateTransactionSplitRules(
    [offerPayload],
    sellerId,
    [
      {
        sellerExternalId: coproducerSellerExternalId1,
        gatewaySellerId: coproducerSellerId1,
        offers: [{ ...offerPayload, commission: commissionCoproducer1 }],
      },
      {
        sellerExternalId: coproducerSellerExternalId2,
        gatewaySellerId: coproducerSellerId2,
        offers: [{ ...offerPayload, commission: commissionCoproducer2 }],
      },
    ],
    {
      sellerExternalId: affiliateSellerExternalId,
      gatewaySellerId: affiliateSellerId,
      offers: [{ ...offerPayload, commission: commissionAffiliate }],
    },
  )

  const total = split
    .reduce((acc, { splitValue }) => acc.add(splitValue), defaultCurrency(0))
    .add(defaultCurrency(originalPrice).multiply(0.06))

  expect(total).toStrictEqual(defaultCurrency(originalPrice))

  expect(split).toStrictEqual([
    {
      sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 359_55,
      type: 'seller',
    },
    {
      sellerId: affiliateSellerExternalId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 141_00,
      type: 'affiliation',
    },
    {
      sellerId: coproducerSellerExternalId1,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 239_70,
      type: 'coproduction',
    },
    {
      sellerId: coproducerSellerExternalId2,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 199_75,
      type: 'coproduction',
    },
  ])
})

test('generate transaction split rules with coproduction and affiliation - with order bump', async () => {
  const services = (
    await testSetup(
      'Generate transaction split rules with coproduction and affiliation - with order bump',
    )
  ).services

  const affiliateSellerExternalId = randomUUID()
  const affiliateSellerId = randomUUID()
  const commissionAffiliate = 30
  const commissionCoproducer1 = 30
  const commissionCoproducer2 = 40
  const coproducerSellerExternalId1 = randomUUID()
  const coproducerSellerExternalId2 = randomUUID()
  const coproducerSellerId1 = randomUUID()
  const coproducerSellerId2 = randomUUID()
  const newPrice = null
  const offerId1 = randomUUID()
  const offerId2 = randomUUID()
  const originalPrice1 = 1_000_00
  const originalPrice2 = 2_000_00
  const offerPayload1 = { offerId: offerId1, newPrice, originalPrice: originalPrice1 }
  const offerPayload2 = { offerId: offerId2, newPrice, originalPrice: originalPrice2 }
  const sellerId = randomUUID()

  const split = services.split.generateTransactionSplitRules(
    [offerPayload1, offerPayload2],
    sellerId,
    [
      {
        sellerExternalId: coproducerSellerExternalId1,
        gatewaySellerId: coproducerSellerId1,
        offers: [
          { ...offerPayload1, commission: commissionCoproducer1 },
          { ...offerPayload2, commission: commissionCoproducer1 },
        ],
      },
      {
        sellerExternalId: coproducerSellerExternalId2,
        gatewaySellerId: coproducerSellerId2,
        offers: [
          { ...offerPayload1, commission: commissionCoproducer2 },
          { ...offerPayload2, commission: commissionCoproducer2 },
        ],
      },
    ],
    {
      sellerExternalId: affiliateSellerExternalId,
      gatewaySellerId: affiliateSellerId,
      offers: [
        { ...offerPayload1, commission: commissionAffiliate },
        { ...offerPayload2, commission: commissionAffiliate },
      ],
    },
  )

  const total = split
    .reduce((acc, { splitValue }) => acc.add(splitValue), defaultCurrency(0))
    .add(defaultCurrency(originalPrice1 + originalPrice2).multiply(0.06))

  expect(total).toStrictEqual(defaultCurrency(originalPrice1 + originalPrice2))

  expect(split).toStrictEqual([
    {
      sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 592_20,
      type: 'seller',
    },
    {
      sellerId: affiliateSellerExternalId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 846_00,
      type: 'affiliation',
    },
    {
      sellerId: coproducerSellerExternalId1,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 592_20,
      type: 'coproduction',
    },
    {
      sellerId: coproducerSellerExternalId2,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 789_60,
      type: 'coproduction',
    },
  ])
})

test('generate transaction split rules with coproduction and affiliation - with order bump and partial commissions for coproducers and affiliate', async () => {
  const services = (
    await testSetup(
      'Generate transaction split rules with coproduction and affiliation - with order bump and partial commissions for coproducers and affiliate',
    )
  ).services

  const affiliateSellerExternalId = randomUUID()
  const affiliateSellerId = randomUUID()
  const commissionAffiliate = 30
  const commissionCoproducer1 = 30
  const commissionCoproducer2 = 40
  const coproducerSellerExternalId1 = randomUUID()
  const coproducerSellerExternalId2 = randomUUID()
  const coproducerSellerId1 = randomUUID()
  const coproducerSellerId2 = randomUUID()
  const newPrice = null
  const offerId1 = randomUUID()
  const offerId2 = randomUUID()
  const originalPrice1 = 1_000_00
  const originalPrice2 = 2_000_00
  const offerPayload1 = { offerId: offerId1, newPrice, originalPrice: originalPrice1 }
  const offerPayload2 = { offerId: offerId2, newPrice, originalPrice: originalPrice2 }
  const sellerId = randomUUID()

  const split = services.split.generateTransactionSplitRules(
    [offerPayload1, offerPayload2],
    sellerId,
    [
      {
        sellerExternalId: coproducerSellerExternalId1,
        gatewaySellerId: coproducerSellerId1,
        offers: [{ ...offerPayload1, commission: commissionCoproducer1 }],
      },
      {
        sellerExternalId: coproducerSellerExternalId2,
        gatewaySellerId: coproducerSellerId2,
        offers: [{ ...offerPayload2, commission: commissionCoproducer2 }],
      },
    ],
    {
      sellerExternalId: affiliateSellerExternalId,
      gatewaySellerId: affiliateSellerId,
      offers: [{ ...offerPayload1, commission: commissionAffiliate }],
    },
  )

  const total = split
    .reduce((acc, { splitValue }) => acc.add(splitValue), defaultCurrency(0))
    .add(defaultCurrency(originalPrice1 + originalPrice2).multiply(0.06))

  expect(total).toStrictEqual(defaultCurrency(originalPrice1 + originalPrice2))

  expect(split).toStrictEqual([
    {
      sellerId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 1_588_60,
      type: 'seller',
    },
    {
      sellerId: affiliateSellerExternalId,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 282_00,
      type: 'affiliation',
    },
    {
      sellerId: coproducerSellerExternalId1,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 197_40,
      type: 'coproduction',
    },
    {
      sellerId: coproducerSellerExternalId2,
      feeType: 'free',
      splitType: 'fixed',
      splitValue: 752_00,
      type: 'coproduction',
    },
  ])
})

test('Create transaction posteriori splits for the clickmax seller', async () => {
  const services = (await testSetup('Create transaction posteriori splits for the clickmax seller'))
    .services

  const invoiceId = randomUUID()
  const transactionId = randomUUID()
  const gatewaySellerId = randomUUID()
  const sellerId = Env.CLICKMAX_IOPAY_SELLER_ID

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions: [randomUUID(), transactionId],
      }
    },
  })
  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(async () => provider)

  const splits = await services.split.createTransactionPosterioriSplits(
    {
      id: seedIoPayGatewayId,
      name: seedIoPayGatewayName,
      endpointUrl: seedIoPayGatewayApiUrl,
    },
    invoiceId,
    sellerId,
    gatewaySellerId,
    transactionId,
    [],
  )

  expect(splits).toStrictEqual([])

  const transactionPosterioriSplits = await paymentsDb
    .selectFrom('TransactionPosterioriSplits')
    .selectAll()
    .where('transactionId', '=', transactionId)
    .execute()

  expect(transactionPosterioriSplits).toStrictEqual([])

  expect(provider.calls).toStrictEqual([])
})

test('Create transaction posteriori splits for some seller', async () => {
  const services = (await testSetup('Create transaction posteriori splits for some seller'))
    .services

  const invoiceId = randomUUID()

  const {
    gatewaySellers: [gatewaySeller],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: 10000,
        type: 'credit',
        installments: 1,
        details: { installments: 1 },
        orderBumpIds: [],
        daysFromCreation: 0,
      },
    },
  })

  const splitId = randomUUID()

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions: [randomUUID(), transaction!.externalId],
      }
    },
    createPosterioriSplit() {
      return {
        splitId,
      }
    },
  })
  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(async () => provider)

  const splits = await services.split.createTransactionPosterioriSplits(
    {
      id: seedIoPayGatewayId,
      name: seedIoPayGatewayName,
      endpointUrl: seedIoPayGatewayApiUrl,
    },
    invoiceId,
    gatewaySeller!.externalId,
    gatewaySeller!.id,
    transaction!.id,
    [],
  )

  expect(splits).toStrictEqual([
    {
      externalId: splitId,
      gatewaySellerId: gatewaySeller!.id,
      commission: DEFAULT_SPLIT_PERCENTAGE,
    },
  ])

  const transactionPosterioriSplits = await paymentsDb
    .selectFrom('TransactionPosterioriSplits')
    .selectAll()
    .where('transactionId', '=', transaction!.id)
    .execute()

  expect(transactionPosterioriSplits).toStrictEqual([
    {
      id: expect.any(String),
      percentage: DEFAULT_SPLIT_PERCENTAGE,
      gatewaySellerId: gatewaySeller!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
  ])

  expect(provider.calls).toStrictEqual([
    {
      getInvoiceDetails: {
        invoiceId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: DEFAULT_SPLIT_PERCENTAGE,
        sellerId: gatewaySeller!.externalId,
        transactionId: transaction!.externalId,
      },
    },
  ])
})

test('Create transaction posteriori splits for some seller with affiliation', async () => {
  const services = (
    await testSetup('Create transaction posteriori splits for some seller with affiliation')
  ).services

  const invoiceId = randomUUID()

  const {
    sellers: [seller],
    gateway,
    gatewaySellers: [gatewaySeller],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: 10000,
        type: 'credit',
        installments: 1,
        details: { installments: 1 },
        orderBumpIds: [],
        daysFromCreation: 0,
      },
    },
  })

  const gatewaySellersPayload = [
    gatewaySeller,
    await gatewaySellerGenerator(gateway!.id, seller!.id),
  ]
  const splitId = randomUUID()

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions: [randomUUID(), transaction!.externalId],
      }
    },
    createPosterioriSplit() {
      return {
        splitId,
      }
    },
  })
  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(async () => provider)

  const splits = await services.split.createTransactionPosterioriSplits(
    {
      id: seedIoPayGatewayId,
      name: 'iopay',
      endpointUrl: 'http://localhost:3000',
    },
    invoiceId,
    gatewaySellersPayload[0]!.externalId,
    gatewaySellersPayload[0]!.id,
    transaction!.id,
    [],
    {
      sellerExternalId: gatewaySellersPayload[1]!.externalId,
      gatewaySellerId: gatewaySellersPayload[1]!.id,
      offers: [
        {
          offerId: transaction!.offerId,
          newPrice: null,
          originalPrice: transaction!.amount,
          commission: 10,
        },
      ],
    },
  )

  const amount = defaultCurrency(DEFAULT_SPLIT_PERCENTAGE)

  expect(splits).toStrictEqual([
    {
      externalId: splitId,
      gatewaySellerId: gatewaySellersPayload[0]!.id,
      commission: amount.multiply(90).value,
    },
    {
      externalId: splitId,
      gatewaySellerId: gatewaySellersPayload[1]!.id,
      commission: amount.multiply(10).value,
    },
  ])

  const transactionPosterioriSplits = await paymentsDb
    .selectFrom('TransactionPosterioriSplits')
    .selectAll()
    .where('transactionId', '=', transaction!.id)
    .execute()

  expect(transactionPosterioriSplits).toStrictEqual([
    {
      id: expect.any(String),
      percentage: amount.multiply(90).value,
      gatewaySellerId: gatewaySellersPayload[0]!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
    {
      id: expect.any(String),
      percentage: amount.multiply(10).value,
      gatewaySellerId: gatewaySellersPayload[1]!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
  ])

  expect(provider.calls).toStrictEqual([
    {
      getInvoiceDetails: {
        invoiceId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: amount.multiply(90).value,
        sellerId: gatewaySellersPayload[0]!.externalId,
        transactionId: transaction!.externalId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: amount.multiply(10).value,
        sellerId: gatewaySellersPayload[1]!.externalId,
        transactionId: transaction!.externalId,
      },
    },
  ])
})

test('Create transaction posteriori splits with coproduction', async () => {
  const services = (await testSetup('Create transaction posteriori splits with coproduction'))
    .services

  const NUMBER_OF_COPRODUCERS = 2
  const {
    coproducerGatewaySellers,
    gatewaySellers: [gatewaySeller],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: 10000,
        type: 'credit',
        installments: 1,
        details: { installments: 1 },
        orderBumpIds: [],
        daysFromCreation: 0,
      },
    },
    coproducer: { generate: true, number: NUMBER_OF_COPRODUCERS },
  })

  const invoiceId = randomUUID()
  const split1Id = randomUUID()
  const split2Id = randomUUID()
  const split3Id = randomUUID()

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions: [randomUUID(), transaction!.id],
      }
    },
    createPosterioriSplit(d) {
      if (d.sellerId === gatewaySeller!.externalId) {
        return { splitId: split1Id }
      }

      if (d.sellerId === coproducerGatewaySellers![0]!.externalId) {
        return { splitId: split2Id }
      }

      return {
        splitId: split3Id,
      }
    },
  })
  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(async () => provider)

  const rawCommission2 = 22
  const rawCommission3 = 34

  const commission1 = defaultPercentage(DEFAULT_SPLIT_PERCENTAGE)
    .multiply(100 - rawCommission2 - rawCommission3)
    .divide(100)
  const commission2 = defaultPercentage(DEFAULT_SPLIT_PERCENTAGE)
    .multiply(rawCommission2)
    .divide(100)
  const commission3 = defaultPercentage(DEFAULT_SPLIT_PERCENTAGE)
    .multiply(rawCommission3)
    .divide(100)

  const splits = await services.split.createTransactionPosterioriSplits(
    {
      id: seedIoPayGatewayId,
      name: 'iopay',
      endpointUrl: 'http://localhost:3000',
    },
    invoiceId,
    gatewaySeller!.externalId,
    gatewaySeller!.id,
    transaction!.id,
    [
      {
        sellerExternalId: coproducerGatewaySellers[0]!.externalId,
        gatewaySellerId: coproducerGatewaySellers[0]!.id,
        offers: [
          {
            offerId: transaction!.offerId,
            commission: rawCommission2,
            newPrice: null,
            originalPrice: transaction!.amount,
          },
        ],
      },
      {
        sellerExternalId: coproducerGatewaySellers[1]!.externalId,
        gatewaySellerId: coproducerGatewaySellers[1]!.id,
        offers: [
          {
            offerId: transaction!.offerId,
            commission: rawCommission3,
            newPrice: null,
            originalPrice: transaction!.amount,
          },
        ],
      },
    ],
  )

  expect(splits).toStrictEqual([
    {
      externalId: split1Id,
      gatewaySellerId: gatewaySeller!.id,
      commission: commission1.value,
    },
    {
      externalId: split2Id,
      gatewaySellerId: coproducerGatewaySellers![0]!.id,
      commission: commission2.value,
    },
    {
      externalId: split3Id,
      gatewaySellerId: coproducerGatewaySellers![1]!.id,
      commission: commission3.value,
    },
  ])

  const transactionPosterioriSplits = await paymentsDb
    .selectFrom('TransactionPosterioriSplits')
    .selectAll()
    .where('transactionId', '=', transaction!.id)
    .execute()

  expect(transactionPosterioriSplits).toStrictEqual([
    {
      id: expect.any(String),
      percentage: commission1.value,
      gatewaySellerId: gatewaySeller!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
    {
      id: expect.any(String),
      percentage: commission2.value,
      gatewaySellerId: coproducerGatewaySellers![0]!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
    {
      id: expect.any(String),
      percentage: commission3.value,
      gatewaySellerId: coproducerGatewaySellers![1]!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
  ])

  expect(provider.calls).toStrictEqual([
    {
      getInvoiceDetails: {
        invoiceId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: commission1.value,
        sellerId: gatewaySeller!.externalId,
        transactionId: transaction!.id,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: commission2.value,
        sellerId: coproducerGatewaySellers![0]!.externalId,
        transactionId: transaction!.id,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: commission3.value,
        sellerId: coproducerGatewaySellers![1]!.externalId,
        transactionId: transaction!.id,
      },
    },
  ])

  expect(commission1.add(commission2).add(commission3)).toStrictEqual(
    defaultPercentage(DEFAULT_SPLIT_PERCENTAGE),
  )
})

test('Create transaction posteriori splits with coproduction and affiliation', async () => {
  const services = (
    await testSetup('Create transaction posteriori splits with coproduction and affiliation')
  ).services

  const NUMBER_OF_COPRODUCERS = 2
  const NUMBER_OF_AFFILIATES = 1
  const {
    gatewaySellers: [gatewaySeller],
    coproducerGatewaySellers,
    affiliateGatewaySellers: [affiliateGatewaySeller],
    transactions: [transaction],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    coproducer: { generate: true, number: NUMBER_OF_COPRODUCERS },
    affiliate: { generate: true, number: NUMBER_OF_AFFILIATES },
    transaction: {
      generate: true,
      options: {
        status: 'paid',
        amount: 10000,
        type: 'credit',
        installments: 1,
        details: {
          installments: 1,
        },
        orderBumpIds: [],
      },
    },
  })
  const invoiceId = randomUUID()

  const split1Id = randomUUID()
  const split2Id = randomUUID()
  const split3Id = randomUUID()
  const split4Id = randomUUID()

  const provider = new GatewayProviderMock({
    getInvoiceDetails() {
      return {
        id: invoiceId,
        status: 'paid',
        transactions: [randomUUID(), transaction!.id],
      }
    },
    createPosterioriSplit(d) {
      if (d.sellerId === gatewaySeller!.externalId) {
        return { splitId: split1Id }
      }

      if (d.sellerId === coproducerGatewaySellers[0]!.externalId) {
        return { splitId: split2Id }
      }

      if (d.sellerId === coproducerGatewaySellers[1]!.externalId) {
        return { splitId: split3Id }
      }

      return {
        splitId: split4Id,
      }
    },
  })
  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(async () => provider)

  const rawAffiliationCommission = 25
  const rawCoproductionCommission2 = 22
  const rawCoproductionCommission3 = 34

  const affiliationCommission1 = defaultPercentage(DEFAULT_SPLIT_PERCENTAGE)
    .multiply(rawAffiliationCommission)
    .divide(100)
  const coproductionCommission1 = defaultPercentage(DEFAULT_SPLIT_PERCENTAGE)
    .multiply(100 - rawAffiliationCommission)
    .divide(100)
    .multiply(100 - rawCoproductionCommission2 - rawCoproductionCommission3)
    .divide(100)
  const coproductionCommission2 = defaultPercentage(DEFAULT_SPLIT_PERCENTAGE)
    .multiply(100 - rawAffiliationCommission)
    .divide(100)
    .multiply(rawCoproductionCommission2)
    .divide(100)
  const coproductionCommission3 = defaultPercentage(DEFAULT_SPLIT_PERCENTAGE)
    .multiply(100 - rawAffiliationCommission)
    .divide(100)
    .multiply(rawCoproductionCommission3)
    .divide(100)

  const splits = await services.split.createTransactionPosterioriSplits(
    {
      id: seedIoPayGatewayId,
      name: 'iopay',
      endpointUrl: 'http://localhost:3000',
    },
    invoiceId,
    gatewaySeller!.externalId,
    gatewaySeller!.id,
    transaction!.id,
    [
      {
        sellerExternalId: coproducerGatewaySellers[0]!.externalId,
        gatewaySellerId: coproducerGatewaySellers[0]!.id,
        offers: [
          {
            offerId: transaction!.offerId,
            commission: rawCoproductionCommission2,
            newPrice: null,
            originalPrice: transaction!.amount,
          },
        ],
      },
      {
        sellerExternalId: coproducerGatewaySellers[1]!.externalId,
        gatewaySellerId: coproducerGatewaySellers[1]!.id,
        offers: [
          {
            offerId: transaction!.offerId,
            commission: rawCoproductionCommission3,
            newPrice: null,
            originalPrice: transaction!.amount,
          },
        ],
      },
    ],
    {
      sellerExternalId: affiliateGatewaySeller!.externalId,
      gatewaySellerId: affiliateGatewaySeller!.id,
      offers: [
        {
          offerId: transaction!.offerId,
          commission: rawAffiliationCommission,
          newPrice: null,
          originalPrice: transaction!.amount,
        },
      ],
    },
  )

  expect(splits).toStrictEqual([
    {
      externalId: split1Id,
      gatewaySellerId: gatewaySeller!.id,
      commission: coproductionCommission1.value,
    },
    {
      externalId: split4Id,
      gatewaySellerId: affiliateGatewaySeller!.id,
      commission: affiliationCommission1.value,
    },
    {
      externalId: split2Id,
      gatewaySellerId: coproducerGatewaySellers[0]!.id,
      commission: coproductionCommission2.value,
    },
    {
      externalId: split3Id,
      gatewaySellerId: coproducerGatewaySellers[1]!.id,
      commission: coproductionCommission3.value,
    },
  ])

  const transactionPosterioriSplits = await paymentsDb
    .selectFrom('TransactionPosterioriSplits')
    .selectAll()
    .where('transactionId', '=', transaction!.id)
    .execute()

  expect(transactionPosterioriSplits).toStrictEqual([
    {
      id: expect.any(String),
      percentage: coproductionCommission1.value,
      gatewaySellerId: gatewaySeller!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
    {
      id: expect.any(String),
      percentage: affiliationCommission1.value,
      gatewaySellerId: affiliateGatewaySeller!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
    {
      id: expect.any(String),
      percentage: coproductionCommission2.value,
      gatewaySellerId: coproducerGatewaySellers[0]!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
    {
      id: expect.any(String),
      percentage: coproductionCommission3.value,
      gatewaySellerId: coproducerGatewaySellers[1]!.id,
      transactionId: transaction!.id,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    },
  ])

  expect(provider.calls).toStrictEqual([
    {
      getInvoiceDetails: {
        invoiceId,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: coproductionCommission1.value,
        sellerId: gatewaySeller!.externalId,
        transactionId: transaction!.id,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: affiliationCommission1.value,
        sellerId: affiliateGatewaySeller!.externalId,
        transactionId: transaction!.id,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: coproductionCommission2.value,
        sellerId: coproducerGatewaySellers[0]!.externalId,
        transactionId: transaction!.id,
      },
    },
    {
      createPosterioriSplit: {
        commissionPercentage: coproductionCommission3.value,
        sellerId: coproducerGatewaySellers[1]!.externalId,
        transactionId: transaction!.id,
      },
    },
  ])

  expect(
    coproductionCommission1
      .add(coproductionCommission2)
      .add(coproductionCommission3)
      .add(affiliationCommission1),
  ).toStrictEqual(defaultPercentage(DEFAULT_SPLIT_PERCENTAGE))
})
