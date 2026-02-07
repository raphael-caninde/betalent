import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { Env } from '../../util/environment.js'
import { db } from '../../util/test/databases.js'
import { testSetup } from '../../util/test/setup.js'

test('ensure that user can add legacy access', async () => {
  const setup = await testSetup('ensure that user can add legacy access')
  const { services } = setup

  const email = `email-${randomUUID()}@email.com`

  // Criar e liberar acesso legacy ao user
  const response = await services.checkoutInternal.processInternalCheckout(
    {
      ownerId: Env.CLICKMAX_OWNER_ID,
      platform: 'ticto',
      buyer: {
        name: `name-${randomUUID()}`,
        email,
        document: '12345678909',
        telephone: {
          countryCode: '55',
          areaCode: '11',
          number: '987654321',
        },
      },
      status: 'trial_started',
      value: 100,
      product: '123',
      // legacy
      offer: '0',
      order: '123',
      transaction: randomUUID(),
      method: 'credit_card',
      installments: 1,
    },
    setup.logger,
  )

  expect(response).toBeDefined()

  const user = await db
    .selectFrom('api.Users')
    .selectAll()
    .where('email', '=', email)
    .executeTakeFirstOrThrow()

  expect(user.email).toBe(email)
})
