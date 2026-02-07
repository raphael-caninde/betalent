import { randomUUID } from 'node:crypto'
import { beforeAll, expect, test, vi } from 'vitest'
import { type PixExpiredSchema, UnitTypes } from '../../queue/models.js'
import { apiDb, eventsDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
})

test('it should create an event if pix is not paid after expiration time', async () => {
  await using setup = await testSetup('Test pix expired worker')
  const {
    buyers: [buyer],
    offers: [offer],
    sellers: [seller],
    project,
    transactions: [transaction],
  } = await mockBaseGenerator({
    transaction: {
      generate: true,
      options: {
        type: 'pix',
        status: 'canceled',
        daysFromCreation: 1,
      },
    },
    gateway: { options: { id: seedIoPayGatewayId } },
  })
  const eventPayload = {
    buyerId: buyer!.id,
    offerId: offer!.id,
    ownerId: seller!.id,
    projectId: project.id,
    transactionId: transaction!.id,
  }

  const jobId = randomUUID()
  const data: PixExpiredSchema = {
    jobId,
    type: 'pix_expired',
    data: { eventData: { ...eventPayload, expirationDate: new Date().toISOString() } },
    delay: { unit: UnitTypes.seconds, time: 1 },
  }

  vi.spyOn(setup.services.leads, 'getOrCreateLead').mockResolvedValue({ id: randomUUID() })

  const response = await setup.sender.sendJob(data)
  expect(response).toBe(true)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.id === data.jobId) {
      break
    }
  }

  const event = await eventsDb
    .selectFrom('Messages')
    .selectAll()
    .where('Messages.event', '=', 'pix.expired.v1')
    .executeTakeFirstOrThrow()

  //@ts-expect-error
  const { leadId, ...expectedPayload } = event.payload

  expect(event).toBeDefined()
  expect(leadId).toBeDefined()
  expect(expectedPayload).toStrictEqual(eventPayload)
  await eventsDb.deleteFrom('Messages').where('Messages.id', '=', event.id).execute()
})

test('it should not create an event if pix is paid', async () => {
  await using setup = await testSetup('Test pix expired worker')
  const {
    buyers: [buyer],
    offers: [offer],
    sellers: [seller],
    project,
    transactions: [transaction],
  } = await mockBaseGenerator({
    transaction: {
      generate: true,
      options: {
        type: 'pix',
        status: 'paid',
        daysFromCreation: 1,
      },
    },
    gateway: { options: { id: seedIoPayGatewayId } },
  })
  const eventPayload = {
    buyerId: buyer!.id,
    offerId: offer!.id,
    ownerId: seller!.id,
    projectId: project.id,
    transactionId: transaction!.id,
  }

  const jobId = randomUUID()
  const data: PixExpiredSchema = {
    jobId,
    type: 'pix_expired',
    data: { eventData: { ...eventPayload, expirationDate: new Date().toISOString() } },
    delay: { unit: UnitTypes.seconds, time: 1 },
  }

  vi.spyOn(setup.services.leads, 'getOrCreateLead').mockResolvedValue({ id: randomUUID() })

  const response = await setup.sender.sendJob(data)
  expect(response).toBe(true)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.id === data.jobId) {
      break
    }
  }

  const event = await eventsDb
    .selectFrom('Messages')
    .selectAll()
    .where('Messages.event', '=', 'pix.expired.v1')
    .executeTakeFirst()

  expect(event).not.toBeDefined()
})
