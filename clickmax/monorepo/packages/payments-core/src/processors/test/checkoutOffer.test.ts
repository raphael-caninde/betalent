import { randomUUID } from 'node:crypto'
import { beforeAll, expect, test, vi } from 'vitest'
import type { CheckoutOffer } from '../../checkout/models.js'
import { apiDb, eventsDb, paymentsDb, productsDb, redisDb } from '../../util/test/databases.js'
import { seedIoPayGatewayId } from '../../util/test/gateways.js'
import { generateBuyerOptions } from '../../util/test/generateBuyerOptions.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { queues } from '../../util/test/queues.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
})

test.todo('it should process a checkout offer via payments queue', async () => {
  const setup = await testSetup(
    'it should process a checkout offer via payments queue',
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

  const jobId = randomUUID()
  const response = await setup.sender.sendJob({
    jobId,
    type: 'checkout_offer',
    data: {
      checkoutOfferBody,
      cmCookie: 'mock-cm-cookie',
      offer: { ...offer!, projectId: project.id },
      oneClickBuyData: undefined,
      orderBumps: [],
      leadId: randomUUID(),
    },
  })
  expect(response).toBe(true)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.id === jobId) {
      break
    }
  }

  const eventBoletoGenerated = await eventsDb
    .selectFrom('Messages')
    .select(['id', 'event', 'payload'])
    .where('Messages.event', '=', 'checkout.boleto.generated.v1')
    .executeTakeFirstOrThrow()

  const eventTransactionCreated = await eventsDb
    .selectFrom('Messages')
    .select(['id', 'event', 'payload'])
    .where('Messages.event', '=', 'checkout.transaction.created.v1')
    .executeTakeFirstOrThrow()

  expect(eventBoletoGenerated).to.exist
  expect(eventBoletoGenerated).toStrictEqual({
    id: expect.any(String),
    event: 'checkout.boleto.generated.v1',
    payload: {
      leadId: expect.any(String),
      buyerId: buyer!.id,
      offerId: offer!.id,
      ownerId: offer!.ownerId,
      projectId: project.id,
      transactionId: expect.any(String),
      expirationDate: expect.any(String),
    },
  })

  expect(eventTransactionCreated).to.exist
  expect(eventTransactionCreated).toStrictEqual({
    id: expect.any(String),
    event: 'checkout.transaction.created.v1',
    payload: {
      type: 'boleto',
      leadId: expect.any(String),
      buyerId: buyer!.id,
      offerId: offer!.id,
      ownerId: offer!.ownerId,
      buyerName: buyer!.name,
      projectId: project.id,
      buyerEmail: buyer!.email,
      transactionId: expect.any(String),
    },
  })

  await eventsDb.deleteFrom('Messages').where('Messages.id', '=', eventBoletoGenerated.id).execute()
  await eventsDb
    .deleteFrom('Messages')
    .where('Messages.id', '=', eventTransactionCreated.id)
    .execute()
})
