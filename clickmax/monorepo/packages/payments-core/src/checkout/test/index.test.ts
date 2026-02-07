import { randomBytes, randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { fakerPT_BR as faker } from '@faker-js/faker'
import type { FastifyInstance } from 'fastify'
import { beforeAll, expect, suite, test, vi } from 'vitest'
import { getGatewayProvider } from '../../gateways/providers/factory.js'
import { apiDb, paymentsDb, productsDb, redisDb } from '../../util/test/databases.js'
import { TestEnv } from '../../util/test/environment.js'
import { seedIoPayGatewayId } from '../../util/test/gateways.js'
import { generateBuyerOptions } from '../../util/test/generateBuyerOptions.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { queues } from '../../util/test/queues.js'
import { testSetup } from '../../util/test/setup.js'
import { type CheckoutOffer, TrackCheckoutLeadBody } from '../models.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let cardPayloadGenerator: typeof mocks.cardPayloadGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  cardPayloadGenerator = mocks.cardPayloadGenerator
})

test('Calculate monthly interest', async () => {
  const services = (await testSetup('Calculate monthly interest')).services

  expect(services.checkout.calculateMonthlyInterest(1_000_00, 1)).toStrictEqual(1_000_00)
  expect(services.checkout.calculateMonthlyInterest(1_000_00, 5)).toStrictEqual(217_87)
  expect(services.checkout.calculateMonthlyInterest(1_000_00, 10)).toStrictEqual(116_77)
  expect(services.checkout.calculateMonthlyInterest(1_000_00, 12)).toStrictEqual(100_00)
})

test('Get monthly interest', async () => {
  const services = (await testSetup('Get monthly interest')).services

  const monthlyInterest = services.checkout.getMonthlyInterest(1_000_00, 12)

  expect(monthlyInterest).toStrictEqual([
    { installment: 1, value: 1_000_00 },
    { installment: 2, value: 522_02 },
    { installment: 3, value: 353_00 },
    { installment: 4, value: 268_53 },
    { installment: 5, value: 217_87 },
    { installment: 6, value: 184_12 },
    { installment: 7, value: 160_04 },
    { installment: 8, value: 141_99 },
    { installment: 9, value: 127_97 },
    { installment: 10, value: 116_77 },
    { installment: 11, value: 107_61 },
    { installment: 12, value: 100_00 },
  ])
})

test('Get monthly interest without installments', async () => {
  const services = (await testSetup('Get monthly interest without installments')).services

  const monthlyInterest = services.checkout.getMonthlyInterest(1_000_00)

  expect(monthlyInterest).toStrictEqual([])
})

test('it should create an crm.lead.create.v1', async () => {
  const { services } = await testSetup('it should create an crm.lead.create.v1')
  const dispatcherMock: Array<unknown> = []

  const {
    sellers: [seller],
    project: { id: projectId },
    offers: [offer],
  } = await mockBaseGenerator({ gateway: { options: { id: seedIoPayGatewayId } } })

  const { hash } = offer!
  const ownerId = seller!.id
  const mockLead = mockSchema(TrackCheckoutLeadBody, { hash })
  const mockCookie = randomBytes(32).toString('hex')

  const response = await services.checkout.getLeadCreatedEventData(
    mockCookie,
    {
      hash: mockLead.hash,
      email: mockLead.email,
      fullName: mockLead.fullName,
      telephone: mockLead.telephone,
      funnelCreatedLead: false,
    },
    {
      dispatch: (...params: Array<unknown>) => dispatcherMock.push(params),
    } as unknown as FastifyInstance['dispatcher'],
    null,
  )

  expect(response).to.exist
  expect(response.message).toBe('Lead created successfully')
  expect(dispatcherMock).toStrictEqual([
    [
      'crm.lead.create.v1',
      {
        visitorId: mockCookie,
        ownerId,
        projectId,
        pageId: undefined,
        offerId: offer!.id,
        email: mockLead.email,
        fullName: mockLead.fullName,
        telephone: mockLead.telephone ? mockLead.telephone.replace(/\D/gm, '') : undefined,
        utmCampaign: undefined,
        utmContent: undefined,
        utmMedium: undefined,
        utmSource: undefined,
        utmTerm: undefined,
      },
      {
        logger: null,
      },
    ],
  ])
})

// Note: Tests below will only run if Env.CLICKMAX_TEST_PROCESS_CHECKOUT_OFFER in .env.test is true and if the IOPAY-Proxy is running
suite.runIf(TestEnv.CLICKMAX_TEST_PROCESS_CHECKOUT_OFFER)('Process Checkout Offer', () => {
  test('Process checkout offer with payment type pix', async () => {
    const setup = await testSetup('Process checkout offer with payment type pix', redisDb, queues)
    const services = setup.services
    const {
      project,
      offers: [offer],
      buyers: [buyer],
    } = await mockBaseGenerator({
      gateway: { options: { id: seedIoPayGatewayId } },
      offer: {
        options: {
          isRecurrent: false,
          paymentMethods: {
            pix: { active: true },
            credit: { active: true, installments: 12 },
            boleto: { active: true },
            recurrence: null,
          },
          originalPrice: Math.floor(Math.random() * 699999) + 1,
        },
      },
      buyer: { options: generateBuyerOptions() },
    })

    // Deleting gatewayBuyer to avoid conflicts - It will be created again in processCheckoutOffer
    await paymentsDb.deleteFrom('GatewayBuyers').where('buyerId', '=', buyer!.id).execute()

    const checkoutOfferBody: CheckoutOffer = {
      offer: offer!.hash,
      recaptcha: '',
      buyer: {
        name: buyer!.name,
        email: buyer!.email,
        document: buyer!.document,
        telephone: buyer!.telephone,
        address: buyer!.address,
      },
      type: 'pix',
      linkCheckout: 'http://localhost:3000',
      fingerprint: 'mock-fingerprint',
    }
    vi.spyOn(services.leads, 'getOrCreateLead').mockResolvedValue({ id: randomUUID() })
    const response = await services.checkout.processCheckoutOffer(
      {
        checkoutOfferBody: checkoutOfferBody,
        cmCookie: 'mock-cookie',
        dispatcher: setup.eventDispatcher,
        offer: { ...offer!, projectId: project.id },
        orderBumps: [],
        paymentsServices: services,
        leadId: randomUUID(),
      },
      null,
    )

    expect(response).toStrictEqual({
      buyer: {
        id: buyer!.id,
        name: buyer!.name,
        email: buyer!.email,
      },
      cardId: undefined,
      checkoutResponse: {
        id: expect.any(String),
        status: 'pending',
        type: 'pix',
        qrcodeUrl: expect.stringContaining('/api/pix/qrcode/'),
        code: expect.any(String),
        expirationDate: expect.any(String),
        buyerId: buyer!.id,
        cardId: undefined,
      },
      errors: [],
      gatewayId: seedIoPayGatewayId,
      isPaid: false,
      leadId: expect.any(String),
      success: true,
    })
  })

  test('Process checkout offer with payment type boleto', async () => {
    const setup = await testSetup(
      'Process checkout offer with payment type boleto',
      redisDb,
      queues,
    )
    const services = setup.services
    const {
      project,
      offers: [offer],
      buyers: [buyer],
    } = await mockBaseGenerator({
      gateway: { options: { id: seedIoPayGatewayId } },
      offer: {
        options: {
          isRecurrent: false,
          paymentMethods: {
            pix: { active: true },
            credit: { active: true, installments: 12 },
            boleto: { active: true },
            recurrence: null,
          },
          originalPrice: Math.floor(Math.random() * 699999) + 1,
        },
      },
      buyer: { options: generateBuyerOptions() },
    })

    // Deleting gatewayBuyer to avoid conflicts - It will be created again in processCheckoutOffer
    await paymentsDb.deleteFrom('GatewayBuyers').where('buyerId', '=', buyer!.id).execute()

    const checkoutOfferBody: CheckoutOffer = {
      offer: offer!.hash,
      recaptcha: '',
      buyer: {
        name: buyer!.name,
        email: buyer!.email,
        document: buyer!.document,
        telephone: buyer!.telephone,
        address: buyer!.address,
      },
      type: 'boleto',
      linkCheckout: 'http://localhost:3000',
      fingerprint: 'mock-fingerprint',
    }

    vi.spyOn(services.leads, 'getOrCreateLead').mockResolvedValue({ id: randomUUID() })
    const response = await services.checkout.processCheckoutOffer(
      {
        checkoutOfferBody: checkoutOfferBody,
        cmCookie: 'mock-cookie',
        dispatcher: setup.eventDispatcher,
        offer: { ...offer!, projectId: project.id },
        orderBumps: [],
        paymentsServices: services,
        leadId: randomUUID(),
      },
      null,
    )

    expect(response).toStrictEqual({
      buyer: {
        id: buyer!.id,
        name: buyer!.name,
        email: buyer!.email,
      },
      cardId: undefined,
      checkoutResponse: {
        id: expect.any(String),
        status: 'pending',
        type: 'boleto',
        barcode: expect.any(String),
        boletoUrl: expect.stringContaining('https://boletos.pagzoop.com/'),
        expirationDate: expect.any(String),
        buyerId: buyer!.id,
        cardId: undefined,
      },
      errors: [],
      gatewayId: seedIoPayGatewayId,
      isPaid: false,
      leadId: expect.any(String),
      success: true,
    })
  })

  test('Process checkout offer with payment type credit (transaction)', async () => {
    const setup = await testSetup(
      'Process checkout offer with payment type credit (transaction)',
      redisDb,
      queues,
    )
    const services = setup.services

    const {
      gateway,
      project,
      offers: [offer],
      buyers: [buyer],
    } = await mockBaseGenerator({
      gateway: { options: { id: seedIoPayGatewayId } },
      offer: {
        options: {
          isRecurrent: false,
          paymentMethods: {
            pix: { active: true },
            credit: { active: true, installments: 12 },
            boleto: { active: true },
            recurrence: null,
          },
          originalPrice: Math.floor(Math.random() * 699999) + 1,
        },
      },
      buyer: { options: generateBuyerOptions() },
    })

    // Deleting gatewayBuyer to avoid conflicts - It will be created again in processCheckoutOffer
    await paymentsDb.deleteFrom('GatewayBuyers').where('buyerId', '=', buyer!.id).execute()

    // Get first and last name
    const [firstName, lastName] = buyer!.name.split(/(?<=^\S+)\s/)

    // Card tokenize via proxy
    const tokenizeBody = {
      customer: {
        first_name: firstName,
        last_name: lastName,
        email: buyer!.email,
        document: buyer!.document,
        reference_id: '000001',
      },
      holder_name: buyer!.name,
      expiration_month: 12,
      expiration_year: 2027,
      card_number: faker.finance.creditCardNumber(),
      security_code: faker.finance.creditCardCVV(),
      holder_document: buyer!.document,
      subscription_use: true,
    }

    // Get provider
    const provider = await getGatewayProvider(gateway)

    // Get card token
    const token = await provider.getCardTokenizationAuth()

    const tokenizeResponse = await fetch(
      'https://iopay-proxy.clickmax.localhost/api/v1/card/tokenize/token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tokenizeBody),
      },
    )

    // Extract tokens
    const {
      card: {
        tokens: { id_customer: customerId, id_card: cardId },
      },
    } = (await tokenizeResponse.json()) as any

    // Update buyer with externalId
    await paymentsDb
      .updateTable('GatewayBuyers')
      .set({ externalId: customerId })
      .where('buyerId', '=', buyer!.id)
      .execute()

    const checkoutOfferBody: CheckoutOffer = {
      offer: offer!.hash,
      recaptcha: '',
      buyer: {
        name: buyer!.name,
        email: buyer!.email,
        document: buyer!.document,
        telephone: buyer!.telephone,
        address: buyer!.address,
      },
      type: 'credit',
      installments: 1,
      cards: {
        iopay: { ...(await cardPayloadGenerator(buyer!.id)), customerId, cardId },
      },
      linkCheckout: 'http://localhost:3000',
      fingerprint: 'mock-fingerprint',
    }
    vi.spyOn(services.leads, 'getOrCreateLead').mockResolvedValue({ id: randomUUID() })
    const response = await services.checkout.processCheckoutOffer(
      {
        checkoutOfferBody: checkoutOfferBody,
        cmCookie: 'mock-cookie',
        dispatcher: setup.eventDispatcher,
        offer: { ...offer!, projectId: project.id },
        orderBumps: [],
        paymentsServices: services,
        leadId: randomUUID(),
      },
      null,
    )

    // Get created gatewayBuyerCardId from database
    const gatewayBuyerCardId = await paymentsDb
      .selectFrom('GatewayBuyerCards')
      .select('id')
      .where('externalId', '=', cardId)
      .executeTakeFirst()
      .then((card) => card?.id)

    expect(response).toStrictEqual({
      buyer: {
        id: buyer!.id,
        name: buyer!.name,
        email: buyer!.email,
      },
      cardId: gatewayBuyerCardId,
      checkoutResponse: {
        buyerId: buyer!.id,
        cardId: gatewayBuyerCardId,
        id: expect.any(String),
        status: 'paid',
        type: 'credit',
      },
      errors: [],
      gatewayId: seedIoPayGatewayId,
      isPaid: true,
      leadId: expect.any(String),
      success: true,
    })
  })

  test('Process checkout offer with payment type credit (recurrence)', async () => {
    const setup = await testSetup(
      'Process checkout offer with payment type credit (recurrence)',
      redisDb,
      queues,
    )
    const services = setup.services

    const {
      gateway,
      project,
      offers: [offer],
      buyers: [buyer],
    } = await mockBaseGenerator({
      gateway: { options: { id: seedIoPayGatewayId } },
      offer: {
        options: {
          isRecurrent: true,
          paymentMethods: {
            pix: { active: false },
            credit: { active: true },
            boleto: { active: false },
            recurrence: {
              frequency: 'monthly',
              interval: 1,
              duration: 12,
              tolerancePeriod: 1,
              gracePeriod: 14,
            },
          },
          originalPrice: Math.floor(Math.random() * 699999) + 1,
        },
      },
      buyer: { options: generateBuyerOptions() },
    })

    // Deleting gatewayBuyer to avoid conflicts - It will be created again in processCheckoutOffer
    await paymentsDb.deleteFrom('GatewayBuyers').where('buyerId', '=', buyer!.id).execute()

    // Get provider
    const provider = await getGatewayProvider({
      id: gateway.id,
      name: gateway.name,
      endpointUrl: gateway.endpointUrl,
    })

    // Get first and last name
    const [firstName, lastName] = buyer!.name.split(/(?<=^\S+)\s/)

    // Card tokenize via proxy
    const tokenizeBody = {
      customer: {
        first_name: firstName,
        last_name: lastName,
        email: buyer!.email,
        document: buyer!.document,
        reference_id: '000001',
      },
      holder_name: buyer!.name,
      expiration_month: 12,
      expiration_year: 2027,
      card_number: faker.finance.creditCardNumber(),
      security_code: faker.finance.creditCardCVV(),
      holder_document: buyer!.document,
      subscription_use: true,
    }

    // Get card token
    const token = await provider.getCardTokenizationAuth()

    const tokenizeResponse = await fetch(
      'https://iopay-proxy.clickmax.localhost/api/v1/card/tokenize/token',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(tokenizeBody),
      },
    )

    // Extract tokens
    const {
      card: {
        tokens: { id_customer: customerId, id_card: cardId },
      },
    } = (await tokenizeResponse.json()) as any

    // Update buyer with externalId
    await paymentsDb
      .updateTable('GatewayBuyers')
      .set({ externalId: customerId })
      .where('buyerId', '=', buyer!.id)
      .execute()

    const checkoutOfferBody: CheckoutOffer = {
      offer: offer!.hash,
      recaptcha: '',
      buyer: {
        name: buyer!.name,
        email: buyer!.email,
        document: buyer!.document,
        telephone: buyer!.telephone,
        address: buyer!.address,
      },
      type: 'credit',
      installments: 12,
      cards: {
        iopay: { ...(await cardPayloadGenerator(buyer!.id)), customerId, cardId },
      },
      linkCheckout: 'http://localhost:3000',
      fingerprint: 'mock-fingerprint',
    }
    vi.spyOn(services.leads, 'getOrCreateLead').mockResolvedValue({ id: randomUUID() })
    const response = await services.checkout.processCheckoutOffer(
      {
        checkoutOfferBody: checkoutOfferBody,
        cmCookie: 'mock-cookie',
        dispatcher: setup.eventDispatcher,
        offer: { ...offer!, projectId: project.id },
        orderBumps: [],
        paymentsServices: services,
        leadId: randomUUID(),
      },
      null,
    )

    // Get created gatewayBuyerCardId from database
    const gatewayBuyerCardId = await paymentsDb
      .selectFrom('GatewayBuyerCards')
      .select('id')
      .where('externalId', '=', cardId)
      .executeTakeFirst()
      .then((card) => card?.id)

    expect(response).toStrictEqual({
      buyer: {
        id: buyer!.id,
        name: buyer!.name,
        email: buyer!.email,
      },
      cardId: gatewayBuyerCardId,
      checkoutResponse: {
        buyerId: buyer!.id,
        cardId: gatewayBuyerCardId,
        id: expect.any(String),
        status: 'active',
        type: 'subscription',
      },
      errors: [],
      gatewayId: seedIoPayGatewayId,
      isPaid: true,
      leadId: expect.any(String),
      success: true,
    })
  })
})
