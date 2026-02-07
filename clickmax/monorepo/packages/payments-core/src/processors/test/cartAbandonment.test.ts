import { randomUUID } from 'node:crypto'
import { beforeAll, expect, test } from 'vitest'
import { type CartAbandonmentSchema, UnitTypes } from '../../queue/models.js'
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

test('it should create an event if cart is abandoned', async () => {
  await using setup = await testSetup('Test cart abandonment job')
  const {
    buyers: [buyer],
    offers: [offer],
    sellers: [seller],
    project,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
  })
  const eventPayload = {
    ownerId: seller!.id,
    email: buyer!.email,
    offerId: offer!.id,
    projectId: project.id,
  }

  const jobId = randomUUID()
  const data: CartAbandonmentSchema = {
    jobId,
    type: 'cart_abandonment',
    data: { eventData: eventPayload },
    delay: { unit: UnitTypes.seconds, time: 1 },
  }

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
    .where('Messages.event', '=', 'cart.abandonment.v1')
    .executeTakeFirstOrThrow()

  //@ts-expect-error
  const { leadId, ...expectedPayload } = event.payload

  const { offerId, ownerId, projectId } = eventPayload
  expect(event).toBeDefined()
  expect(leadId).toBeDefined()
  expect(expectedPayload).toStrictEqual({ offerId, ownerId, projectId })
  await eventsDb.deleteFrom('Messages').where('Messages.id', '=', event.id).execute()
})
