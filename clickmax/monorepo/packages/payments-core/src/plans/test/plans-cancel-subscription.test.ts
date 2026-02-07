import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { beforeAll, expect, test } from 'vitest'
import { FirstOrCreateRecurrence } from '../../subscription/models.js'
import { apiDb, crmDb, flowsDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { GatewayProviderMock, seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
})

test('Get plans cancel subscription preview data', async () => {
  const ownerId = randomUUID()
  const { services } = await testSetup('Get plans cancel subscription preview data')

  await apiDb
    .insertInto('Users')
    .values({
      id: ownerId,
      email: `${randomUUID()}@test.com`,
      firstName: 'Test',
      lastName: 'Test',
      password: randomUUID(),
    })
    .execute()

  const projectId = randomUUID()
  await apiDb
    .insertInto('Projects')
    .values({
      id: projectId,
      ownerId,
      name: 'test',
      slug: randomUUID(),
    })
    .execute()

  await Promise.all([
    apiDb
      .insertInto('Domains')
      .values({
        origin: 'test.com',
        name: 'test.com',
        ownerId,
        status: 'active',
      })
      .execute(),
    apiDb
      .insertInto('Funnels')
      .values({
        projectId,
        name: randomUUID(),
        path: randomUUID(),
        videos: [],
      })
      .execute(),
    apiDb
      .insertInto('Pages')
      .values({
        projectId,
        name: randomUUID(),
        slug: randomUUID(),
        type: 'landing',
      })
      .execute(),
    flowsDb
      .insertInto('Flows')
      .values({
        ownerId,
        projectId,
        name: randomUUID(),
      })
      .execute(),
    crmDb
      .insertInto('Leads')
      .values({
        ownerId,
        name: randomUUID(),
      })
      .execute(),
    crmDb
      .insertInto('Leads')
      .values({
        ownerId,
        name: randomUUID(),
      })
      .execute(),
  ])

  const data = await services.plans.getCancelSubscriptionPreviewData(ownerId)

  expect(data).toEqual({
    leadsCount: 2,
    domainsCount: 1,
    funnelsCount: 1,
    projectsCount: 1,
    pagesCount: 1,
    flowsCount: 1,
  })
})

test('should throw error when trying to cancel subscription that does not belong to owner', async () => {
  /// esse teste apenas verifica a checagem de ownerId. Não necessariamente cria corretamente uma subscription.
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

  const subscription = await services.subscription.createSubscription(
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

  const randomOwnerId = randomUUID()
  await expect(
    services.plans.cancelOwnerSubscription(
      { reason: 'test reason', subscriptionId: subscription.id },
      randomOwnerId,
    ),
  ).rejects.toThrow('Subscription not found')
})
