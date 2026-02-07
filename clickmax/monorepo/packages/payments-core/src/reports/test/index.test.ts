import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import {
  BuyerSchema,
  GatewayBuyerCardSchema,
  GatewayBuyerSchema,
  GatewayRecurrencesSchema,
  GatewaySchema,
  RecurrencesSchema,
  SellerSchema,
  SubscriptionsSchema,
  TrackingSchema,
  TransactionSchema,
} from '@clickmax/models/payments'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { beforeEach, expect, suite, test } from 'vitest'
import { paymentsDb, productsDb } from '../../util/test/databases.js'
import { TestEnv } from '../../util/test/environment.js'
import { testSetup } from '../../util/test/setup.js'
import { ReportService } from '../services.js'

suite.runIf(TestEnv.CLICKMAX_TEST_REPORT)('Report', () => {
  beforeEach(async () => {
    await paymentsDb.deleteFrom('Sellers').execute()
    await paymentsDb.deleteFrom('Buyers').execute()
    await paymentsDb.deleteFrom('Gateways').execute()
    await paymentsDb.deleteFrom('GatewayBuyers').execute()
    await paymentsDb.deleteFrom('GatewayBuyerCards').execute()
    await paymentsDb.deleteFrom('Trackings').execute()
    await paymentsDb.deleteFrom('Recurrences').execute()
    await paymentsDb.deleteFrom('GatewayRecurrences').execute()
    await paymentsDb.deleteFrom('Subscriptions').execute()
  })

  test('Get reports subscriptions', async () => {
    const services = (await testSetup('Get reports subscriptions')).services
    const sellerId = '97041add-ef1a-4c11-ad53-3c47171808db'
    const sellerPayload = mockSchema(SellerSchema, {
      id: sellerId,
      accountType: 'individual' as const,
      business: null,
    })
    await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()

    const productPayload = mockSchema(ProductSchema, {
      name: randomUUID(),
    })
    await productsDb.insertInto('Products').values(productPayload).execute()

    const membershipDataPayload = {
      tokens: {
        apiKey: 'your_api_key',
        apiSecret: null,
      },
      url: 'https://example.com',
      productId: productPayload.id,
      platform: 'examplePlatform',
      adminAccess: {
        email: 'admin@example.com',
        password: 'securepassword',
        link: 'https://admin.example.com',
      },
    }

    const additionalInfoPayload = {
      someKey: 'someValue',
      anotherKey: 123,
    }

    const offerPayload = mockSchema(OfferSchema, {
      ownerId: sellerId,
      productId: productPayload.id,
      isMain: true,
      hash: 'some_hash',
      externalUrl: null,
      name: randomUUID(),
      description: null,
      language: null,
      country: null,
      limitToRefund: null,
      supportEmail: null,
      currency: 'USD',
      originalPrice: 100,
      newPrice: null,
      showTimer: false,
      checkoutImages: [],
      type: 'other',
      status: 'approved',
      paymentMethods: [],
      membershipData: membershipDataPayload,
      additionalInfo: additionalInfoPayload,
      isRecurrent: false,
      defaultCommission: null,
      refusedReason: null,
      moderatorId: null,
      moderatedAt: null,
      internalNotes: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      offerSupportEmailId: null,
    })
    await productsDb.insertInto('Offers').values(offerPayload).execute()

    const buyerPayload = mockSchema(BuyerSchema, {
      name: 'John Doe',
      email: 'john@example.com',
    })
    await paymentsDb.insertInto('Buyers').values(buyerPayload).execute()

    const gatewayPayload = mockSchema(GatewaySchema, {
      name: 'Test Gateway',
    })
    await paymentsDb.insertInto('Gateways').values(gatewayPayload).execute()

    const gatewayBuyerPayload = mockSchema(GatewayBuyerSchema, {
      buyerId: buyerPayload.id,
      gatewayId: gatewayPayload.id,
    })
    await paymentsDb.insertInto('GatewayBuyers').values(gatewayBuyerPayload).execute()

    const gatewayBuyerCardPayload = mockSchema(GatewayBuyerCardSchema, {
      externalId: randomUUID(),
      holderName: 'John Doe',
      brand: 'Visa',
      firstDigits: '123456',
      lastDigits: '7890',
      expirationMonth: '12',
      expirationYear: '2025',
      isDefault: true,
      gatewayBuyerId: gatewayBuyerPayload.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await paymentsDb.insertInto('GatewayBuyerCards').values(gatewayBuyerCardPayload).execute()

    const trackingPayload = mockSchema(TrackingSchema, {
      utmSource: 'source_example',
      utmMedium: 'medium_example',
      utmCampaign: 'campaign_example',
      utmTerm: 'term_example',
      utmContent: 'content_example',
      affiliationHash: 'hash_example',
      createdAt: new Date(),
    })
    await paymentsDb.insertInto('Trackings').values(trackingPayload).execute()

    const recurrencePayload = mockSchema(RecurrencesSchema, {
      offerId: offerPayload.id,
      sellerId: sellerId,
      gracePeriod: 0,
      tolerancePeriod: 0,
      duration: 12,
      frequency: 'monthly',
      amount: 100,
    })
    await paymentsDb.insertInto('Recurrences').values(recurrencePayload).execute()

    const gatewayRecurrencePayload = mockSchema(GatewayRecurrencesSchema, {
      recurrenceId: recurrencePayload.id,
      gatewayId: gatewayPayload.id,
    })
    await paymentsDb.insertInto('GatewayRecurrences').values(gatewayRecurrencePayload).execute()

    const subscriptionPayload = mockSchema(SubscriptionsSchema, {
      externalId: randomUUID(),
      gatewayRecurrenceId: gatewayRecurrencePayload.id,
      gatewayBuyerId: gatewayBuyerPayload.id,
      gatewayBuyerCardId: gatewayBuyerCardPayload.id,
      trackingId: trackingPayload.id,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    await paymentsDb.insertInto('Subscriptions').values(subscriptionPayload).execute()

    const result = await services.reports.getReportsSubscription([offerPayload.id])

    expect(Array.isArray(result)).toBe(true)
    expect(result[0]).toEqual({
      customerCode: buyerPayload.id,
      customerName: buyerPayload.name,
      offerCode: offerPayload.id,
      offerName: offerPayload.name,
      product: productPayload.name,
      planName: 'report',
      orderDate: expect.any(Date),
      subscriptionStatus: subscriptionPayload.status,
      planPeriod: '12',
      planAmount: 100,
      amountPaid: 100,
      paidRecurringCount: 1,
      paidRecurringAmount: 100,
      nextChargeDate: expect.any(String),
      lastTransactionCode: null,
      lastTransactionDate: expect.any(String),
      cancellationRequestDate: expect.any(Date),
      cancellationEffectiveDate: expect.any(Date),
      freePeriod: false,
      freePeriodDuration: 0,
      freePeriodExpiration: expect.any(String),
      paymentMethod: null,
    })
  })

  test('Get reports transactions', async () => {
    const reportService = new ReportService(paymentsDb, productsDb)

    const sellerId = '97041add-ef1a-4c11-ad53-3c47171808dc'
    const sellerPayload = mockSchema(SellerSchema, {
      id: sellerId,
      accountType: 'individual' as const,
      business: null,
    })
    await paymentsDb.insertInto('Sellers').values(sellerPayload).execute()

    const productPayload = mockSchema(ProductSchema, {
      name: randomUUID(),
    })
    await productsDb.insertInto('Products').values(productPayload).execute()

    const offerPayload = mockSchema(OfferSchema, {
      ownerId: sellerId,
      productId: productPayload.id,
      name: 'Test Offer',
      status: 'approved',
      offerSupportEmailId: null,
    })
    await productsDb.insertInto('Offers').values(offerPayload).execute()

    const buyerPayload = mockSchema(BuyerSchema, {
      name: 'Jane Doe',
      email: 'jane@example.com',
    })
    await paymentsDb.insertInto('Buyers').values(buyerPayload).execute()

    const gatewayPayload = mockSchema(GatewaySchema, {
      name: 'Test Gateway t',
    })
    await paymentsDb.insertInto('Gateways').values(gatewayPayload).execute()

    const gatewayBuyerPayload = mockSchema(GatewayBuyerSchema, {
      buyerId: buyerPayload.id,
      gatewayId: gatewayPayload.id,
    })
    await paymentsDb.insertInto('GatewayBuyers').values(gatewayBuyerPayload).execute()

    const transactionPayload = mockSchema(TransactionSchema, {
      type: 'credit',
      subscriptionId: randomUUID(),
      amount: 100,
      status: 'completed',
      createdAt: new Date(),
      offerId: offerPayload.id,
      sellerId: sellerId,
    })
    await paymentsDb.insertInto('Transactions').values(transactionPayload).execute()

    const result = await reportService.getReportsTransactions([offerPayload.id])

    expect(Array.isArray(result)).toBe(true)
    expect(result.length).toBeGreaterThan(0)
    expect(result[0]).toEqual({
      transactionId: transactionPayload.id,
      offerId: offerPayload.id,
      typePayment: transactionPayload.type,
      amount: transactionPayload.amount,
      statusTransaction: transactionPayload.status,
      transactionsCreatedAt: expect.any(Date),
      affiliateSplitsId: expect.any(String),
      affiliateSplitsAmount: expect.any(Number),
      affiliateSplitsCommission: expect.any(Number),
      affiliateSplitsCreatedAt: expect.any(Date),
      coproductionSplitsId: expect.any(String),
      coproductionSplitsAmount: expect.any(Number),
      coproductionSplitsCommission: expect.any(Number),
      coproductionSplitsStatus: expect.any(String),
      coproductionSplitsCreatedAt: expect.any(Date),
    })
  })
})
