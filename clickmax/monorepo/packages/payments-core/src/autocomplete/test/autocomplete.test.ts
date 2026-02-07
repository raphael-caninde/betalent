import assert from 'node:assert'
import { randomUUID } from 'node:crypto'
import { beforeAll, expect, test } from 'vitest'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { GatewayProviderMock, seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
})

test('list utms', async () => {
  const services = (await testSetup('Create transaction')).services
  const provider = new GatewayProviderMock()
  const {
    offers: [offer],
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
    buyers: [buyer],
    gatewayBuyers: [gatewayBuyer],
    gatewayBuyerCards,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewayBuyerCard: { generate: true },
    offer: { options: { originalPrice: 10000 } },
  })

  const gatewayBuyerCard = gatewayBuyerCards[buyer!.id]![0]
  const cardExternalId = randomUUID()

  const tracking1 = await services.tracking.createTracking({
    utmSource: 'google',
    utmMedium: 'cpc',
    utmCampaign: 'campaign_name',
    utmContent: 'content_name',
    utmTerm: 'term_name',
    affiliationHash: 'affiliation_hash',
    pageId: undefined,
  })
  assert(tracking1)

  await Promise.all([
    services.transaction.createTransaction(
      provider,
      {
        offerId: offer!.id,
        sellerId: seller!.id,
        gatewayId: seedIoPayGatewayId,
        amount: offer!.originalPrice,
        gatewayBuyerId: gatewayBuyer!.id,
        buyerExternalId: gatewayBuyer!.externalId,
        cardExternalId,
        cardId: gatewayBuyerCard!.id,
        installments: 2,
        type: 'credit',
        trackingId: tracking1.id!,
        orderBumpIds: [],
      },
      [],
      [],
    ),
  ])

  const utms = await services.autocomplete.listUTMs(gatewaySeller?.sellerId!)
  expect(utms).toMatchObject({
    utmSource: expect.arrayContaining(['google']),
    utmMedium: expect.arrayContaining(['cpc']),
    utmCampaign: expect.arrayContaining(['campaign_name']),
    utmContent: expect.arrayContaining(['content_name']),
    utmTerm: expect.arrayContaining(['term_name']),
  })
})
