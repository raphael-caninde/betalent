import { mockSchema } from '@clickmax/models/base'
import { WithdrawSchema } from '@clickmax/models/payments'
import { beforeAll, expect, test, vi } from 'vitest'
import { apiDb, paymentsDb, productsDb, redisDb } from '../../util/test/databases.js'
import { GatewayProviderMock, seedIoPayGatewayId } from '../../util/test/gateways.js'
import mockGenerators from '../../util/test/mockGenerators.js'
import { queues } from '../../util/test/queues.js'
import { testSetup } from '../../util/test/setup.js'

let mocks: Awaited<ReturnType<typeof mockGenerators>>
let mockBaseGenerator: typeof mocks.mockBaseGenerator

beforeAll(async () => {
  mocks = await mockGenerators(apiDb, productsDb, paymentsDb)
  mockBaseGenerator = mocks.mockBaseGenerator
})

test('Get withdraws', async () => {
  const services = (await testSetup('Get withdraws')).services

  const {
    sellers: [seller],
    gatewaySellerBankAccounts,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: true },
  })
  const gatewaySellerBankAccount = gatewaySellerBankAccounts[seller!.id]![0]

  const withdrawPayload = mockSchema(WithdrawSchema, {
    gatewaySellerBankAccountId: gatewaySellerBankAccount!.id,
    transferredAt: new Date(),
    reason: null,
  })
  await paymentsDb.insertInto('Withdraws').values(withdrawPayload).execute()

  const withdrawsResponse = await services.withdraw.getWithdraws(seller!.id, {
    page: 1,
    perPage: 1,
  })

  expect(withdrawsResponse.meta).toStrictEqual({
    countItens: 1,
    countPages: 1,
    perPage: 1,
  })
  expect(withdrawsResponse.data[0]).toStrictEqual({
    total: '1',
    amount: withdrawPayload.amount,
    status: withdrawPayload.status,
    reason: withdrawPayload.reason,
    isAutomatic: withdrawPayload.isAutomatic,
    createdAt: expect.any(Date),
    transferredAt: expect.any(Date),
  })
})

test('Create withdraw', async () => {
  const services = (await testSetup('Create withdraw', redisDb, queues)).services

  const getGatewayProvider = await import('../../gateways/providers/factory.js')

  const gatewayProviderMock = new GatewayProviderMock()

  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(
    async () => gatewayProviderMock,
  )

  const {
    sellers: [seller],
    gatewaySellerBankAccounts,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: true },
  })
  const gatewaySellerBankAccount = gatewaySellerBankAccounts[seller!.id]![0]

  await services.withdraw.createWithdraw(
    seller!.id,
    10000,
    {
      total: 11000,
      balances: [
        {
          gateway: {
            id: seedIoPayGatewayId,
            name: 'iopay1',
            endpointUrl: 'http://localhost:3000',
          },
          availableBalance: 9000,
        },
        {
          gateway: {
            id: seedIoPayGatewayId,
            name: 'iopay2',
            endpointUrl: 'http://localhost:3000',
          },
          availableBalance: 1000,
        },
        {
          gateway: {
            id: seedIoPayGatewayId,
            name: 'iopay3',
            endpointUrl: 'http://localhost:3000',
          },
          availableBalance: 1000,
        },
      ],
    },
    null,
  )

  expect(gatewayProviderMock.calls).toStrictEqual([
    { makeTransfer: expect.anything() },
    { makeTransfer: expect.anything() },
  ])

  const withdraws = await paymentsDb
    .selectFrom('Withdraws')
    .selectAll()
    .where('Withdraws.gatewaySellerBankAccountId', '=', gatewaySellerBankAccount!.id)
    .orderBy('createdAt', 'asc')
    .execute()

  expect(withdraws[0]).toStrictEqual({
    id: expect.any(String),
    amount: 9000,
    status: 'completed',
    externalId: expect.any(String),
    gatewaySellerBankAccountId: gatewaySellerBankAccount!.id,
    transferredAt: expect.any(Date),
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
    isAutomatic: false,
    reason: null,
  })
  expect(withdraws[1]).toStrictEqual({
    id: expect.any(String),
    amount: 1000,
    status: 'completed',
    externalId: expect.any(String),
    gatewaySellerBankAccountId: gatewaySellerBankAccount!.id,
    transferredAt: expect.any(Date),
    createdAt: expect.any(Date),
    updatedAt: expect.any(Date),
    isAutomatic: false,
    reason: null,
  })
})

test('Create withdraw throws insufficient funds', async () => {
  const services = (await testSetup('Create withdraw throws insufficient funds')).services

  const getGatewayProvider = await import('../../gateways/providers/factory.js')

  const gatewayProviderMock = new GatewayProviderMock()

  vi.spyOn(getGatewayProvider, 'getGatewayProvider').mockImplementation(
    async () => gatewayProviderMock,
  )

  const {
    sellers: [seller],
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
  })

  const createWithdraw = async () =>
    await services.withdraw.createWithdraw(
      seller!.id,
      10000,
      {
        total: 5000,
        balances: [
          {
            gateway: {
              id: seedIoPayGatewayId,
              name: 'iopay',
              endpointUrl: 'http://localhost:3000',
            },
            availableBalance: 5000,
          },
        ],
      },
      null,
    )

  await expect(createWithdraw()).rejects.toThrow('Insufficient funds')
})

test('Update withdraw status by external id', async () => {
  const services = (await testSetup('Update withdraw status by external id')).services

  const {
    sellers: [seller],
    gatewaySellerBankAccounts,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: true },
  })
  const gatewaySellerBankAccount = gatewaySellerBankAccounts[seller!.id]![0]

  const withdrawPayload = mockSchema(WithdrawSchema, {
    gatewaySellerBankAccountId: gatewaySellerBankAccount!.id,
    transferredAt: new Date(),
    status: 'pending',
    amount: 14093763,
  })
  await paymentsDb.insertInto('Withdraws').values(withdrawPayload).execute()

  await services.withdraw.updateOrCreateWithdrawStatus(
    withdrawPayload.externalId,
    'completed',
    'ZA - Transferencia Devolv; Z7 - Agência ou conta des;',
    false,
    withdrawPayload.amount,
    gatewaySellerBankAccount!.id,
  )

  const withdrawsResponse = await paymentsDb
    .selectFrom('Withdraws')
    .select(['status', 'reason', 'isAutomatic', 'amount', 'gatewaySellerBankAccountId'])
    .where('externalId', '=', withdrawPayload.externalId)
    .executeTakeFirstOrThrow()

  expect(withdrawsResponse).toStrictEqual({
    status: 'completed',
    reason: 'ZA - Transferencia Devolv; Z7 - Agência ou conta des;',
    isAutomatic: false,
    amount: withdrawPayload.amount,
    gatewaySellerBankAccountId: gatewaySellerBankAccount!.id,
  })
})

test('Create withdraw if not exists', async () => {
  const services = (await testSetup('Create withdraw if not exists')).services

  const {
    sellers: [seller],
    gatewaySellerBankAccounts,
  } = await mockBaseGenerator({
    gateway: { options: { id: seedIoPayGatewayId } },
    gatewaySellerBankAccount: { generate: true },
  })
  const gatewaySellerBankAccount = gatewaySellerBankAccounts[seller!.id]![0]

  const withdrawPayload = mockSchema(WithdrawSchema, {
    gatewaySellerBankAccountId: gatewaySellerBankAccount!.id,
    transferredAt: new Date(),
    status: 'pending',
    amount: 14093763,
  })

  await services.withdraw.updateOrCreateWithdrawStatus(
    withdrawPayload.externalId,
    'completed',
    'ZA - Transferencia Devolv; Z7 - Agência ou conta des;',
    false,
    withdrawPayload.amount,
    gatewaySellerBankAccount!.externalId,
  )

  const withdrawsResponse = await paymentsDb
    .selectFrom('Withdraws')
    .select(['status', 'reason', 'isAutomatic', 'amount', 'gatewaySellerBankAccountId'])
    .where('externalId', '=', withdrawPayload.externalId)
    .executeTakeFirstOrThrow()

  expect(withdrawsResponse).toStrictEqual({
    status: 'completed',
    reason: 'ZA - Transferencia Devolv; Z7 - Agência ou conta des;',
    isAutomatic: false,
    amount: withdrawPayload.amount,
    gatewaySellerBankAccountId: gatewaySellerBankAccount!.id,
  })
})
