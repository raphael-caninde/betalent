import { randomInt, randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { PaymentsSellerBusinessSchema, SellerSchema } from '@clickmax/models/payments'
import { beforeAll, expect, test } from 'vitest'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'
import { CreateAndUpdateSeller } from '../models.js'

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

test('Get seller', async () => {
  const services = (await testSetup('Get seller')).services

  const sellersPayload = await Promise.all([
    sellerGenerator(await userGenerator()),
    sellerGenerator(await userGenerator()),
  ])
  for (const payload of sellersPayload) {
    const seller = await services.seller.getSeller(payload.id)
    expect(seller).toStrictEqual({
      ...payload,
      ownerMonthlyIncome: payload.ownerMonthlyIncome || 0,
      profession: payload.profession || null,
      business: payload.business || null,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })
  }
})

test('Get seller with valid bank account', async () => {
  const services = (await testSetup('Get seller with valid bank account')).services

  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: true },
  })

  const sellerResponse = await services.seller.getSellerWithValidBankAccount(seller!.id)

  expect(sellerResponse).toStrictEqual({
    ...seller,
    ownerMonthlyIncome: seller!.ownerMonthlyIncome || 0,
    profession: seller!.profession || null,
    business: seller!.business || null,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Get seller with invalid bank account throws seller not found', async () => {
  const services = (await testSetup('Get seller with invalid bank account throws seller not found'))
    .services

  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: false },
  })

  const getSeller = async () => await services.seller.getSellerWithValidBankAccount(seller!.id)

  await expect(getSeller()).rejects.toThrow('no result')
})

test('Create individual seller', async () => {
  const services = (await testSetup('Create individual seller')).services

  const sellerPayload = mockSchema(CreateAndUpdateSeller, {
    id: randomUUID(),
    accountType: 'individual' as const,
    automatedPayouts: true,
    ownerMonthlyIncome: 0,
    profession: null,
    business: null,
    deletedAt: null,
  })
  await services.seller.createSeller(sellerPayload)

  const seller = await paymentsDb
    .selectFrom('Sellers')
    .where('id', '=', sellerPayload.id)
    .where('Sellers.deletedAt', 'is', null)
    .selectAll()
    .executeTakeFirst()

  expect(seller).toStrictEqual({
    ...sellerPayload,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Update individual seller', async () => {
  const services = (await testSetup('Update individual seller')).services

  const sellersPayload = await Promise.all([
    sellerGenerator(await userGenerator()),
    sellerGenerator(await userGenerator()),
  ])

  const { id, ...sellerPayload } = mockSchema(SellerSchema, {
    accountType: 'individual' as const,
    ownerMonthlyIncome: randomInt(0, 999999),
    profession: null,
    business: null,
    deletedAt: null,
  })

  await services.seller.updateSeller(sellersPayload[0]!.id, sellerPayload)

  const seller = await paymentsDb
    .selectFrom('Sellers')
    .where('id', '=', sellersPayload[0]!.id)
    .where('Sellers.deletedAt', 'is', null)
    .selectAll()
    .executeTakeFirst()

  expect(seller).toStrictEqual({
    ...sellerPayload,
    id: sellersPayload[0]!.id,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Update seller status by external id', async () => {
  const services = (await testSetup('Update seller status by external id')).services

  const {
    gatewaySellers: [gatewaySeller],
  } = await mockBaseGenerator()

  await services.seller.updateSellerStatusByExternalId(gatewaySeller!.externalId, true)

  const seller = await paymentsDb
    .selectFrom('GatewaySellers')
    .select(['isActive'])
    .where('id', '=', gatewaySeller!.id)
    .where('GatewaySellers.deletedAt', 'is', null)
    .executeTakeFirst()

  expect(seller).toStrictEqual({
    isActive: true,
  })
})

test('Create or update individual seller', async () => {
  const services = (await testSetup('Create or update company seller')).services

  const id = randomUUID()

  // first run creates the seller and the second run updates it
  for (let i = 0; i < 2; i++) {
    const sellerPayload = mockSchema(SellerSchema, {
      id,
      accountType: 'individual' as const,
      ownerMonthlyIncome: 0,
      profession: null,
      business: null,
      deletedAt: null,
    })

    await services.seller.createOrUpdateSeller(sellerPayload.id, sellerPayload)

    const seller = await paymentsDb
      .selectFrom('Sellers')
      .where('id', '=', sellerPayload.id)
      .where('Sellers.deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()

    expect(seller).toStrictEqual({
      ...sellerPayload,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })
  }
})

test('Create company seller', async () => {
  const services = (await testSetup('Create company seller')).services

  const sellerPayload = mockSchema(CreateAndUpdateSeller, {
    id: randomUUID(),
    accountType: 'company' as const,
    automatedPayouts: true,
    profession: null,
    ownerMonthlyIncome: 0,
    business: mockSchema(PaymentsSellerBusinessSchema),
    deletedAt: null,
  })
  await services.seller.createSeller(sellerPayload)

  const seller = await paymentsDb
    .selectFrom('Sellers')
    .where('id', '=', sellerPayload.id)
    .where('Sellers.deletedAt', 'is', null)
    .selectAll()
    .executeTakeFirst()

  expect(seller).toStrictEqual({
    ...sellerPayload,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Update company seller', async () => {
  const services = (await testSetup('Update company seller')).services

  const sellersPayload = await Promise.all([
    sellerGenerator(await userGenerator()),
    sellerGenerator(await userGenerator()),
  ])

  const { id, ...sellerPayload } = mockSchema(SellerSchema, {
    accountType: 'company' as const,
    automatedPayouts: false,
    ownerMonthlyIncome: randomInt(0, 999999),
    profession: null,
    business: mockSchema(PaymentsSellerBusinessSchema),
    deletedAt: null,
  })

  await services.seller.updateSeller(sellersPayload[0]!.id, sellerPayload)

  const seller = await paymentsDb
    .selectFrom('Sellers')
    .where('id', '=', sellersPayload[0]!.id)
    .where('Sellers.deletedAt', 'is', null)
    .selectAll()
    .executeTakeFirst()

  expect(seller).toStrictEqual({
    ...sellerPayload,
    id: sellersPayload[0]!.id,
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Create or update company seller', async () => {
  const services = (await testSetup('Create or update company seller')).services

  const id = randomUUID()

  // first run creates the seller and the second run updates it
  for (let i = 0; i < 2; i++) {
    const sellerPayload = mockSchema(SellerSchema, {
      id,
      automatedPayouts: false,
      ownerMonthlyIncome: randomInt(0, 999999),
      accountType: 'company' as const,
      profession: null,
      business: mockSchema(PaymentsSellerBusinessSchema),
      deletedAt: null,
    })

    await services.seller.createOrUpdateSeller(sellerPayload.id, sellerPayload)

    const seller = await paymentsDb
      .selectFrom('Sellers')
      .where('id', '=', sellerPayload.id)
      .where('Sellers.deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()

    expect(seller).toStrictEqual({
      ...sellerPayload,
      id: sellerPayload.id,
      business: sellerPayload.business || null,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })
  }
})
