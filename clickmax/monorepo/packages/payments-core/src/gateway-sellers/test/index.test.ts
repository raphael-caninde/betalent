import { mockSchema } from '@clickmax/models/base'
import { GatewaySellerSchema } from '@clickmax/models/payments'
import { beforeAll, expect, test } from 'vitest'
import { CreateAndUpdateSeller } from '../../sellers/models.js'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { GatewayProviderMock, seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator
let sellerGenerator: typeof mocks.sellerGenerator
let userGenerator: typeof mocks.userGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
  sellerGenerator = mocks.sellerGenerator
  userGenerator = mocks.userGenerator
})

test('Get gateway seller', async () => {
  const services = (await testSetup('Get gateway seller')).services

  const {
    sellers: [seller],
    gatewaySellers: [gatewaySeller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
  })

  const gatewaySellerPayload = await services.gatewaySeller.getGatewaySeller(
    seedIoPayGatewayId,
    seller!.id,
  )

  expect(gatewaySellerPayload).toStrictEqual({
    ...gatewaySeller,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Create gateway seller', async () => {
  const services = (await testSetup('Create gateway seller')).services

  const sellerPayload = await sellerGenerator(await userGenerator())

  const gatewaySellerPayload = mockSchema(GatewaySellerSchema, {
    sellerId: sellerPayload.id,
    gatewayId: seedIoPayGatewayId,
    deletedAt: null,
  })
  await services.gatewaySeller.createGatewaySeller(gatewaySellerPayload)

  const gatewaySeller = await paymentsDb
    .selectFrom('GatewaySellers')
    .where('id', '=', gatewaySellerPayload.id)
    .where('GatewaySellers.deletedAt', 'is', null)
    .selectAll()
    .executeTakeFirst()

  expect(gatewaySeller).toStrictEqual({
    ...gatewaySellerPayload,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Create or update gateway seller', async () => {
  const services = (await testSetup('Create or update gateway seller')).services

  const userPayload = await userGenerator()
  const sellerPayload = await sellerGenerator(userPayload)

  const gatewayProviderMock = new GatewayProviderMock()
  const mockCalls = []

  // first run creates the seller and the second run updates it
  for (let i = 0; i < 2; i++) {
    const payload = mockSchema(CreateAndUpdateSeller)

    await services.gatewaySeller.updateOrCreateGatewaySeller(
      gatewayProviderMock,
      sellerPayload.id,
      seedIoPayGatewayId,
      payload,
    )

    const gatewaySeller = await paymentsDb
      .selectFrom('GatewaySellers')
      .selectAll()
      .where('sellerId', '=', sellerPayload.id)
      .where('gatewayId', '=', seedIoPayGatewayId)
      .where('GatewaySellers.deletedAt', 'is', null)
      .executeTakeFirst()

    expect(gatewaySeller).toStrictEqual({
      id: expect.any(String),
      externalId: expect.any(String),
      sellerId: sellerPayload.id,
      gatewayId: seedIoPayGatewayId,
      antifraud: false,
      isActive: true,
      rate: 100,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    })

    const action = i === 0 ? 'createSeller' : 'updateSeller'
    const type = payload.accountType === 'individual' ? 'Individual' : 'Company'
    mockCalls.push({ [action]: expect.anything() }, { [`${action}${type}`]: expect.anything() })
  }

  expect(gatewayProviderMock.calls).toStrictEqual(mockCalls)
})
