import assert from 'node:assert'
import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { GatewaySchema } from '@clickmax/models/payments'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  clickhouseDb,
  crmDb,
  db,
  flowsDb,
  funnelsDb,
  hermesDb,
  paymentsDb,
  productsDb,
} from '../../util/tests/databases.js'
import { createFakeLeads } from '../../util/tests/leads.js'

describe('listLeads with filter', () => {
  test('returns leads with payments count', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        active: true,
        email: `${randomUUID()}@test.test`,
        firstName: 'John',
        lastName: 'Doe',
        password: '123456',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead1, lead2, lead3] = await createFakeLeads(owner.id, undefined, 10)
    assert(lead1)
    assert(lead2)
    assert(lead3)

    const seller = await db
      .insertInto('payments.Sellers')
      .values({
        id: owner.id,
        accountType: 'company',
        birthdate: '1990-01-01',
        email: `${randomUUID()}@test.test`,
        firstName: 'John',
        document: '1234567890',
        lastName: 'Doe',
        mcc: 5812,
        statementDescriptor: 'Test',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const { offers, gatewayBuyer, gatewaySeller } = await prepareFakeTransaction(
      owner.id,
      lead1,
      seller.id,
    )
    const [offer1, offer2, offer3, offer4] = offers

    await Promise.all([
      db
        .insertInto('payments.Transactions')
        .values({
          type: 'credit',
          orderBumpIds: [offer2.id, offer3.id, offer4.id],
          externalId: randomUUID(),
          gatewaySellerId: gatewaySeller.id,
          gatewayBuyerId: gatewayBuyer.id,
          offerId: offer1.id,
          gatewayBuyerCardId: null,
          amount: 599,
          subscriptionId: null,
          status: 'paid',
          trackingId: null,
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          transactionType: ['credit'],
        },
      },
      owner.id,
    )

    expect(response.data.length).toBe(1)

    const dbLead = response.data.find((l) => l.id === lead1!.id)
    assert(dbLead)
    expect(dbLead.purchasesCount).toBe(1)
    expect(dbLead.lifetimeValue).toBe(
      599 + offer2.originalPrice + offer3.originalPrice + offer4.originalPrice,
    )
    expect(dbLead.lastBuy).toBeDefined()
  })

  test('returns leads filtered by payments amount', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        active: true,
        email: `${randomUUID()}@test.test`,
        firstName: 'Jane',
        lastName: 'Smith',
        password: 'abcdef',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead1, lead2, lead3] = await createFakeLeads(owner.id, undefined, 10)
    assert(lead1)
    assert(lead2)
    assert(lead3)

    const seller = await db
      .insertInto('payments.Sellers')
      .values({
        id: owner.id,
        accountType: 'company',
        birthdate: '1990-01-01',
        email: `${randomUUID()}@test.test`,
        firstName: 'John',
        document: '1234567890',
        lastName: 'Doe',
        mcc: 5812,
        statementDescriptor: 'Test',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const {
      offers: offers1,
      gatewayBuyer: gatewayBuyer1,
      gatewaySeller: gatewaySeller1,
    } = await prepareFakeTransaction(owner.id, lead1, seller.id)
    const {
      offers: offers2,
      gatewayBuyer: gatewayBuyer2,
      gatewaySeller: gatewaySeller2,
    } = await prepareFakeTransaction(owner.id, lead2, seller.id)
    const [offer1_1] = offers1
    const offer2_1 = offers2[1]

    // lead1: amount 599
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller1.id,
        gatewayBuyerId: gatewayBuyer1.id,
        offerId: offer1_1.id,
        gatewayBuyerCardId: null,
        amount: offer1_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // lead2: amount 100
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller2.id,
        gatewayBuyerId: gatewayBuyer2.id,
        offerId: offer2_1.id,
        gatewayBuyerCardId: null,
        amount: offer2_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // Filter for leads with payments amount >= 500
    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          averageTicket: {
            min: 500,
          },
        },
      },
      owner.id,
    )

    expect(response.data.length).toBe(1)
    const dbLead = response.data.find((l) => l.id === lead1!.id)
    assert(dbLead)
    expect(dbLead.lifetimeValue).toBeGreaterThanOrEqual(500)
    expect(dbLead.lifetimeValue).toBe(599)
    expect(dbLead.purchasesCount).toBe(1)

    // Filter for leads with payments amount <= 200
    const response2 = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          averageTicket: {
            max: 200,
          },
        },
      },
      owner.id,
    )

    expect(response2.data.length).toBe(1)
    const dbLead2 = response2.data.find((l) => l.id === lead2!.id)
    assert(dbLead2)
    expect(dbLead2.lifetimeValue).toBeLessThanOrEqual(200)
    expect(dbLead2.lifetimeValue).toBe(100)
    expect(dbLead2.purchasesCount).toBe(1)
  })

  test('returns leads filtered by offer IDs', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        active: true,
        email: `${randomUUID()}@test.test`,
        firstName: 'Alice',
        lastName: 'Johnson',
        password: 'password123',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead1, lead2, lead3] = await createFakeLeads(owner.id, undefined, 10)
    assert(lead1)
    assert(lead2)
    assert(lead3)

    const seller = await db
      .insertInto('payments.Sellers')
      .values({
        id: owner.id,
        accountType: 'company',
        birthdate: '1990-01-01',
        email: `${randomUUID()}@test.test`,
        firstName: 'Alice',
        document: '9876543210',
        lastName: 'Johnson',
        mcc: 5812,
        statementDescriptor: 'Test',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const {
      offers: offers1,
      gatewayBuyer: gatewayBuyer1,
      gatewaySeller: gatewaySeller1,
    } = await prepareFakeTransaction(owner.id, lead1, seller.id)
    const {
      offers: offers2,
      gatewayBuyer: gatewayBuyer2,
      gatewaySeller: gatewaySeller2,
    } = await prepareFakeTransaction(owner.id, lead2, seller.id)
    const [offer1_1] = offers1
    const [offer2_1] = offers2

    // lead1: transaction with offer1_1
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller1.id,
        gatewayBuyerId: gatewayBuyer1.id,
        offerId: offer1_1.id,
        gatewayBuyerCardId: null,
        amount: offer1_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // lead2: transaction with offer2_1
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller2.id,
        gatewayBuyerId: gatewayBuyer2.id,
        offerId: offer2_1.id,
        gatewayBuyerCardId: null,
        amount: offer2_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // Filter for leads with specific offer ID
    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          offerIds: [offer1_1.id],
        },
      },
      owner.id,
    )

    expect(response.data.length).toBe(1)
    const dbLead = response.data.find((l) => l.id === lead1!.id)
    assert(dbLead)
    expect(dbLead.lifetimeValue).toBe(offer1_1.originalPrice)
    expect(dbLead.purchasesCount).toBe(1)

    // Filter for multiple offer IDs
    const response2 = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          offerIds: [offer1_1.id, offer2_1.id],
        },
      },
      owner.id,
    )

    expect(response2.data.length).toBe(2)
    expect(response2.data.some((l) => l.id === lead1!.id)).toBe(true)
    expect(response2.data.some((l) => l.id === lead2!.id)).toBe(true)
  })

  test('returns leads filtered by transaction creation date period', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        active: true,
        email: `${randomUUID()}@test.test`,
        firstName: 'Bob',
        lastName: 'Wilson',
        password: 'secure123',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead1, lead2, lead3] = await createFakeLeads(owner.id, undefined, 10)
    assert(lead1)
    assert(lead2)
    assert(lead3)

    const seller = await db
      .insertInto('payments.Sellers')
      .values({
        id: owner.id,
        accountType: 'company',
        birthdate: '1990-01-01',
        email: `${randomUUID()}@test.test`,
        firstName: 'Bob',
        document: '5555555555',
        lastName: 'Wilson',
        mcc: 5812,
        statementDescriptor: 'Test',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const {
      offers: offers1,
      gatewayBuyer: gatewayBuyer1,
      gatewaySeller: gatewaySeller1,
    } = await prepareFakeTransaction(owner.id, lead1, seller.id)
    const {
      offers: offers2,
      gatewayBuyer: gatewayBuyer2,
      gatewaySeller: gatewaySeller2,
    } = await prepareFakeTransaction(owner.id, lead2, seller.id)
    const [offer1_1] = offers1
    const [offer2_1] = offers2

    const now = new Date()
    const pastDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
    const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days from now

    // lead1: transaction from past date
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller1.id,
        gatewayBuyerId: gatewayBuyer1.id,
        offerId: offer1_1.id,
        gatewayBuyerCardId: null,
        amount: offer1_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
        createdAt: pastDate,
        updatedAt: pastDate,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // lead2: transaction from current date
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller2.id,
        gatewayBuyerId: gatewayBuyer2.id,
        offerId: offer2_1.id,
        gatewayBuyerCardId: null,
        amount: offer2_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
        createdAt: now,
        updatedAt: now,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // Filter for leads with transactions from the last 15 days
    const last15Days = new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000)
    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          transactionCreatedAt: {
            from: last15Days,
            to: futureDate,
          },
        },
      },
      owner.id,
    )

    // Should only return lead2 (transaction from current date)
    expect(response.data.length).toBe(1)
    const dbLead = response.data.find((l) => l.id === lead2!.id)
    assert(dbLead)
    expect(dbLead.lifetimeValue).toBe(offer2_1.originalPrice)
    expect(dbLead.purchasesCount).toBe(1)

    // Filter for leads with transactions from the last 45 days
    const last45Days = new Date(now.getTime() - 45 * 24 * 60 * 60 * 1000)
    const response2 = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          transactionCreatedAt: {
            from: last45Days,
            to: futureDate,
          },
        },
      },
      owner.id,
    )

    // Should return both leads (both transactions within 45 days)
    expect(response2.data.length).toBe(2)
    expect(response2.data.some((l) => l.id === lead1!.id)).toBe(true)
    expect(response2.data.some((l) => l.id === lead2!.id)).toBe(true)
  })

  test('returns leads filtered by transaction type', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        active: true,
        email: `${randomUUID()}@test.test`,
        firstName: 'David',
        lastName: 'Miller',
        password: 'password321',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead1, lead2, lead3] = await createFakeLeads(owner.id, undefined, 10)
    assert(lead1)
    assert(lead2)
    assert(lead3)

    const seller = await db
      .insertInto('payments.Sellers')
      .values({
        id: owner.id,
        accountType: 'company',
        birthdate: '1990-01-01',
        email: `${randomUUID()}@test.test`,
        firstName: 'David',
        document: '2222222222',
        lastName: 'Miller',
        mcc: 5812,
        statementDescriptor: 'Test',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const {
      offers: offers1,
      gatewayBuyer: gatewayBuyer1,
      gatewaySeller: gatewaySeller1,
    } = await prepareFakeTransaction(owner.id, lead1, seller.id)
    const {
      offers: offers2,
      gatewayBuyer: gatewayBuyer2,
      gatewaySeller: gatewaySeller2,
    } = await prepareFakeTransaction(owner.id, lead2, seller.id)
    const [offer1_1] = offers1
    const [offer2_1] = offers2

    // lead1: credit transaction
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller1.id,
        gatewayBuyerId: gatewayBuyer1.id,
        offerId: offer1_1.id,
        gatewayBuyerCardId: null,
        amount: offer1_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // lead2: pix transaction
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'pix',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller2.id,
        gatewayBuyerId: gatewayBuyer2.id,
        offerId: offer2_1.id,
        gatewayBuyerCardId: null,
        amount: offer2_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // Filter for credit transactions only
    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          transactionType: ['credit'],
        },
      },
      owner.id,
    )

    expect(response.data.length).toBe(1)
    const dbLead = response.data.find((l) => l.id === lead1!.id)
    assert(dbLead)
    expect(dbLead.lifetimeValue).toBe(offer1_1.originalPrice)
    expect(dbLead.purchasesCount).toBe(1)

    // Filter for pix transactions
    const response2 = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          transactionType: ['pix'],
        },
      },
      owner.id,
    )

    expect(response2.data.length).toBe(1)
    const dbLead2 = response2.data.find((l) => l.id === lead2!.id)
    assert(dbLead2)
    expect(dbLead2.lifetimeValue).toBe(offer2_1.originalPrice)
    expect(dbLead2.purchasesCount).toBe(1)
  })

  test('returns leads filtered by multiple payment criteria', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )

    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        active: true,
        email: `${randomUUID()}@test.test`,
        firstName: 'Grace',
        lastName: 'Wilson',
        password: 'grace789',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead1, lead2, lead3] = await createFakeLeads(owner.id, undefined, 10)
    assert(lead1)
    assert(lead2)
    assert(lead3)

    const seller = await db
      .insertInto('payments.Sellers')
      .values({
        id: owner.id,
        accountType: 'company',
        birthdate: '1990-01-01',
        email: `${randomUUID()}@test.test`,
        firstName: 'Grace',
        document: '6666666666',
        lastName: 'Wilson',
        mcc: 5812,
        statementDescriptor: 'Test',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const {
      offers: offers1,
      gatewayBuyer: gatewayBuyer1,
      gatewaySeller: gatewaySeller1,
    } = await prepareFakeTransaction(owner.id, lead1, seller.id)
    const {
      offers: offers2,
      gatewayBuyer: gatewayBuyer2,
      gatewaySeller: gatewaySeller2,
    } = await prepareFakeTransaction(owner.id, lead2, seller.id)
    const {
      offers: offers3,
      gatewayBuyer: gatewayBuyer3,
      gatewaySeller: gatewaySeller3,
    } = await prepareFakeTransaction(owner.id, lead3, seller.id)
    const [offer1_1] = offers1
    const offer2_1 = offers2[2]
    const offer3_1 = offers3[2]

    // lead1: paid credit transaction with amount >= 500
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller1.id,
        gatewayBuyerId: gatewayBuyer1.id,
        offerId: offer1_1.id,
        gatewayBuyerCardId: null,
        amount: offer1_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // lead2: paid pix transaction with amount >= 500
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'pix',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller2.id,
        gatewayBuyerId: gatewayBuyer2.id,
        offerId: offer2_1.id,
        gatewayBuyerCardId: null,
        amount: offer2_1.originalPrice,
        subscriptionId: null,
        status: 'paid',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // lead3: pending credit transaction with amount < 500
    await db
      .insertInto('payments.Transactions')
      .values({
        type: 'credit',
        orderBumpIds: [],
        externalId: randomUUID(),
        gatewaySellerId: gatewaySeller3.id,
        gatewayBuyerId: gatewayBuyer3.id,
        offerId: offer3_1.id,
        gatewayBuyerCardId: null,
        amount: offer3_1.originalPrice,
        subscriptionId: null,
        status: 'pending',
        trackingId: null,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    // Filter for: paid + credit + amount >= 500
    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
        paymentsFilter: {
          transactionStatus: ['paid'],
          transactionType: ['credit'],
          averageTicket: {
            min: 500,
          },
        },
      },
      owner.id,
    )

    // Should only return lead1 (paid credit transaction with amount >= 500)
    expect(response.data.length).toBe(1)
    const dbLead = response.data.find((l) => l.id === lead1!.id)
    assert(dbLead)
    expect(dbLead.lifetimeValue).toBe(offer1_1.originalPrice)
    expect(dbLead.purchasesCount).toBe(1)
  })
})

async function prepareFakeTransaction(
  ownerId: string,
  lead: { email: string | null; id: string },
  sellerId: string,
) {
  const [product, gateway] = await Promise.all([
    db
      .insertInto('products.Products')
      .values({
        id: randomUUID(),
        name: `${randomUUID()}`,
        ownerId: ownerId,
        projectId: randomUUID(),
      })
      .returningAll()
      .executeTakeFirstOrThrow(),
    db
      .insertInto('payments.Gateways')
      .values(mockSchema(GatewaySchema))
      .returningAll()
      .executeTakeFirstOrThrow(),
  ])

  const offerId1 = randomUUID()
  const offerId2 = randomUUID()
  const offerId3 = randomUUID()
  const offerId4 = randomUUID()

  const offers = await Promise.all([
    db
      .insertInto('products.Offers')
      .values({
        id: offerId1,
        hash: randomUUID(),
        currency: 'BRL',
        name: `${randomUUID()}`,
        originalPrice: 599,
        ownerId: ownerId,
        productId: product.id,
        type: 'course',
      })
      .returningAll()
      .executeTakeFirstOrThrow(),
    db
      .insertInto('products.Offers')
      .values({
        id: offerId2,
        hash: randomUUID(),
        currency: 'BRL',
        name: `${randomUUID()}`,
        originalPrice: 100,
        ownerId: ownerId,
        productId: product.id,
        type: 'course',
      })
      .returningAll()
      .executeTakeFirstOrThrow(),
    db
      .insertInto('products.Offers')
      .values({
        id: offerId3,
        hash: randomUUID(),
        currency: 'BRL',
        name: `${randomUUID()}`,
        originalPrice: 200,
        ownerId: ownerId,
        productId: product.id,
        type: 'course',
      })
      .returningAll()
      .executeTakeFirstOrThrow(),
    db
      .insertInto('products.Offers')
      .values({
        id: offerId4,
        hash: randomUUID(),
        currency: 'BRL',
        name: `${randomUUID()}`,
        originalPrice: 200,
        ownerId: ownerId,
        productId: product.id,
        type: 'course',
      })
      .returningAll()
      .executeTakeFirstOrThrow(),
  ])

  const buyer = await db
    .insertInto('payments.Buyers')
    .values({
      document: '1234567890',
      email: lead.email!,
      name: 'John Doe',
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const [gatewayBuyer, gatewaySeller] = await Promise.all([
    db
      .insertInto('payments.GatewayBuyers')
      .values({
        id: randomUUID(),
        externalId: randomUUID(),
        buyerId: buyer.id,
        gatewayId: gateway.id,
      })
      .returningAll()
      .executeTakeFirstOrThrow(),
    db
      .insertInto('payments.GatewaySellers')
      .values({
        id: randomUUID(),
        sellerId: sellerId,
        gatewayId: gateway.id,
        externalId: randomUUID(),
        rate: 1,
      })
      .returningAll()
      .executeTakeFirstOrThrow(),
  ])

  return {
    offers,
    gatewayBuyer,
    gatewaySeller,
  }
}
