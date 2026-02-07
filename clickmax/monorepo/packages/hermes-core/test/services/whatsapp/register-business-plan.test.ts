import { randomUUID } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { hermesDb, redisDb } from '../../util/databases.js'
import { testServices } from '../../util/setup.js'

// skip pois o teste cria uma instancia na Z-API
describe.skip('registerWhatsappBusinessPlan', () => {
  test('should register instance for user with business plan', async () => {
    const ownerId = randomUUID()
    const services = testServices('register business plan')

    await redisDb.set(
      `{clickmax-accounts}:user:${ownerId}`,
      JSON.stringify({
        access: {
          mainPlanType: 'business',
        },
      }),
    )

    const result = await services.whatsapp.registerWhatsappBusinessPlan(ownerId, null)

    expect(result).toBe(true)

    const instance = await hermesDb
      .selectFrom('WhatsAppInstances')
      .select('id')
      .where('ownerId', '=', ownerId)
      .where('finalizedAt', 'is', null)
      .executeTakeFirst()

    expect(instance).toBeDefined()
  })

  test('should not register instance for user without business plan', async () => {
    const ownerId = randomUUID()
    const services = testServices('register business plan without business plan')

    await redisDb.set(
      `{clickmax-accounts}:user:${ownerId}`,
      JSON.stringify({
        access: {
          mainPlanType: 'whatever',
        },
      }),
    )

    const result = await services.whatsapp
      .registerWhatsappBusinessPlan(ownerId, null)
      .catch(() => {})

    expect(result).toBeUndefined()

    const instance = await hermesDb
      .selectFrom('WhatsAppInstances')
      .select('id')
      .where('ownerId', '=', ownerId)
      .where('finalizedAt', 'is', null)
      .executeTakeFirst()

    expect(instance).toBeUndefined()
  })
})
