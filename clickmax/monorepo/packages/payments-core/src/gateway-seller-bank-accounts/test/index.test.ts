import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { PaymentsSellerBusinessSchema } from '@clickmax/models/payments'
import { beforeAll, expect, test } from 'vitest'
import { apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { GatewayProviderMock, seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { testSetup } from '../../util/test/setup.js'
import { CreateOrUpdateBankAccount } from '../models.js'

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

test('Get seller gateway bank account', async () => {
  const services = (await testSetup('Get seller gateway bank account')).services

  // Bank account is created by the mockBaseGenerator
  const {
    sellers: [seller],
    gatewaySellerBankAccounts,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: true },
  })

  const bankAccount = await services.gatewaySellerBankAccount.getGatewaySellerBankAccount(
    seller!.id,
    seedIoPayGatewayId,
  )

  expect(bankAccount).toStrictEqual({
    ...gatewaySellerBankAccounts[seller!.id]![0],
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Create seller gateway bank account', async () => {
  const services = (await testSetup('Create seller gateway bank account')).services

  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: false },
  })

  const payload = {
    sellerId: seller!.id,
    gatewayId: seedIoPayGatewayId,
    externalId: randomUUID(),
  }

  await services.gatewaySellerBankAccount.createGatewaySellerBankAccount(payload)

  const bankAccount = await paymentsDb
    .selectFrom('GatewaySellerBankAccounts')
    .selectAll()
    .where('sellerId', '=', seller!.id)
    .where('gatewayId', '=', seedIoPayGatewayId)
    .executeTakeFirst()

  expect(bankAccount).toStrictEqual({
    ...payload,
    id: expect.any(String),
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Update seller gateway bank account', async () => {
  const services = (await testSetup('Update seller gateway bank account')).services

  // Bank account is created by the mockBaseGenerator
  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: true },
  })

  const payload = {
    externalId: randomUUID(),
  }

  await services.gatewaySellerBankAccount.updateGatewaySellerBankAccount(
    seller!.id,
    seedIoPayGatewayId,
    payload,
  )

  const bankAccount = await paymentsDb
    .selectFrom('GatewaySellerBankAccounts')
    .selectAll()
    .where('sellerId', '=', seller!.id)
    .where('gatewayId', '=', seedIoPayGatewayId)
    .executeTakeFirst()

  expect(bankAccount).toStrictEqual({
    ...payload,
    sellerId: seller!.id,
    gatewayId: seedIoPayGatewayId,
    id: expect.any(String),
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
  })
})

test('Create or update individual seller gateway bank account', async () => {
  const services = (await testSetup('Create or update individual seller gateway bank account'))
    .services
  const provider = new GatewayProviderMock()

  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: false },
  })

  // first run creates the seller and the second run updates it
  for (let i = 0; i < 2; i++) {
    const payload = mockSchema(CreateOrUpdateBankAccount)

    await services.gatewaySellerBankAccount.createOrUpdateBankAccount(
      provider,
      seller!.id,
      seedIoPayGatewayId,
      randomUUID(),
      payload,
    )

    const bankAccount = await paymentsDb
      .selectFrom('GatewaySellerBankAccounts')
      .selectAll()
      .where('sellerId', '=', seller!.id)
      .where('gatewayId', '=', seedIoPayGatewayId)
      .executeTakeFirst()

    expect(bankAccount).toStrictEqual({
      sellerId: seller!.id,
      gatewayId: seedIoPayGatewayId,
      externalId: expect.any(String),
      id: expect.any(String),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })
  }

  expect(provider.calls).toStrictEqual([
    { createBankAccount: expect.anything() },
    { createBankAccount: expect.anything() },
    { deleteBankAccount: expect.anything() },
  ])
})

test('Create or update company seller gateway bank account', async () => {
  const services = (await testSetup('Create or update company seller gateway bank account'))
    .services
  const provider = new GatewayProviderMock()

  const userPayload = await userGenerator()
  const sellerPayload = await sellerGenerator(userPayload, {
    accountType: 'company',
    business: mockSchema(PaymentsSellerBusinessSchema),
  })

  // first run creates the seller and the second run updates it
  for (let i = 0; i < 2; i++) {
    const payload = mockSchema(CreateOrUpdateBankAccount)

    await services.gatewaySellerBankAccount.createOrUpdateBankAccount(
      provider,
      sellerPayload.id,
      seedIoPayGatewayId,
      randomUUID(),
      payload,
    )

    const bankAccount = await paymentsDb
      .selectFrom('GatewaySellerBankAccounts')
      .selectAll()
      .where('sellerId', '=', sellerPayload.id)
      .where('gatewayId', '=', seedIoPayGatewayId)
      .executeTakeFirst()

    expect(bankAccount).toStrictEqual({
      sellerId: sellerPayload.id,
      gatewayId: seedIoPayGatewayId,
      externalId: expect.any(String),
      id: expect.any(String),
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })
  }

  expect(provider.calls).toStrictEqual([
    { createBankAccount: expect.anything() },
    { createBankAccount: expect.anything() },
    { deleteBankAccount: expect.anything() },
  ])
})
