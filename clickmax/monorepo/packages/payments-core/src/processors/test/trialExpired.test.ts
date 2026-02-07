import { randomUUID } from 'node:crypto'
import { beforeAll, expect, test } from 'vitest'
import { type TrialExpiredSchema, UnitTypes } from '../../queue/models.js'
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

test('it should create an event for the trial that is expired on the day the worker processes the job', async () => {
  const gracePeriod = 14
  await using setup = await testSetup('Test single trial expired worker')
  const {
    buyers: [buyer],
    offers: [offer],
    sellers: [seller],
    project,
    subscriptions: [subscription],
  } = await mockBaseGenerator({
    subscription: { generate: true, options: { gracePeriod } },
    gateway: { options: { id: seedIoPayGatewayId } },
  })

  const eventPayload = {
    buyerId: buyer!.id,
    offerId: offer!.id,
    ownerId: seller!.id,
    projectId: project.id,
    transactionId: subscription!.id,
  }

  const jobId = randomUUID()
  // Testing as a single job, not scheduled
  const data: TrialExpiredSchema = {
    jobId,
    type: 'trial_expired',
    data: null,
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
    .where('Messages.event', '=', 'trial.expired.v1')
    .executeTakeFirstOrThrow()

  //@ts-expect-error
  const { leadId, ...expectedPayload } = event.payload

  expect(event).toBeDefined()
  expect(expectedPayload).toStrictEqual(eventPayload)
  expect(leadId).toBeDefined()
  await eventsDb.deleteFrom('Messages').where('Messages.id', '=', event.id).execute()
})
