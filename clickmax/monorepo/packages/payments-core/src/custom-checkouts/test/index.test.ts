import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import {
  CustomCheckoutSchema,
  PaymentsCustomCheckoutConfigsSchema,
} from '@clickmax/models/payments'
import { expect, test } from 'vitest'
import { paymentsDb } from '../../util/test/databases.js'
import { testSetup } from '../../util/test/setup.js'

test('Get custom checkout', async () => {
  const services = (await testSetup('Get custom checkout')).services

  const customCheckoutPayload = mockSchema(CustomCheckoutSchema, {
    configs: {
      test: randomUUID(),
    },
  })
  await paymentsDb.insertInto('CustomCheckouts').values(customCheckoutPayload).execute()

  const customCheckout = await services.customCheckout.getCustomCheckout(
    customCheckoutPayload.pageId,
    customCheckoutPayload.ownerId,
  )

  expect(customCheckout).toStrictEqual({
    configs: customCheckoutPayload.configs,
    isOTO: false,
  })
})

test('Create or update custom checkout', async () => {
  const services = (await testSetup('Create or update custom checkout')).services

  const ownerId = randomUUID()
  const pageId = randomUUID()

  const ids = []

  for await (const _ of [0, 1]) {
    const payload = {
      configs: mockSchema(PaymentsCustomCheckoutConfigsSchema),
    }

    await services.customCheckout.createOrUpdateCustomCheckout(ownerId, pageId, payload)

    const customCheckout = await paymentsDb
      .selectFrom('CustomCheckouts')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .where('pageId', '=', pageId)
      .executeTakeFirstOrThrow()

    ids.push(customCheckout.id)

    expect(customCheckout).toStrictEqual({
      id: expect.any(String),
      ownerId,
      pageId,
      configs: payload.configs,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
    })
  }

  expect(ids[0]).toBe(ids[1])
})
