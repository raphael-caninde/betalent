import { randomUUID } from 'node:crypto'
import { afterAll, describe, expect, test } from 'vitest'
import { hermesRegisterWhatsappInstanceHandler } from '../../../src/events/listeners/register-instance.js'
import { hermesUnregisterWhatsappInstanceHandler } from '../../../src/events/listeners/unregister-instance.js'
import { EmailService } from '../../../src/index.js'
import { zapiRequester } from '../../../src/providers/whatsapp/zapi.js'
import { apiDb, eventsDb, hermesDb } from '../../util/databases.js'
import { TestEnv } from '../../util/enviroments.js'
import { createEnv } from '../../util/setup.js'

describe.skip('zapi register/unregister private instance', () => {
  const ownerId = randomUUID()
  const config = createEnv('register private instance')

  // garante que todas as instancias de teste registradas sejam removidas
  afterAll(async () => {
    const instances = await hermesDb
      .selectFrom('WhatsAppInstances')
      .select(['id', 'credentials'])
      .where('ownerId', '=', ownerId)
      .execute()

    const removePromise = []

    for (const instance of instances) {
      removePromise.push(
        zapiRequester<{
          id: string
          token: string
        }>({
          method: 'POST',
          url: '/integrator/on-demand/cancel',
          headers: {
            authorization: `Bearer ${TestEnv.CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN}`,
          },
          instance: {
            instanceZid: instance.id,
            credentials: instance.credentials,
          },
        }).catch(console.error),
      )
    }

    await Promise.all(removePromise)
  })

  test('private instance', async () => {
    //register instance
    let instances = await hermesDb
      .selectFrom('WhatsAppInstances')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .execute()

    expect(instances).toHaveLength(0)

    await hermesRegisterWhatsappInstanceHandler(
      {
        hermesDb,
        eventsDb,
        config,
        apiDb,
        emailService: new EmailService(config, hermesDb, apiDb),
        logger: null,
      },
      { ownerId },
    )

    instances = await hermesDb
      .selectFrom('WhatsAppInstances')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .execute()

    expect(instances).toHaveLength(1)
    expect(instances[0]!.ownerId).toBe(ownerId)

    // unregister test
    await hermesUnregisterWhatsappInstanceHandler(
      {
        hermesDb,
        eventsDb,
        config,
        apiDb,
        emailService: new EmailService(config, hermesDb, apiDb),
        logger: null,
      },
      { ownerId },
    )

    instances = await hermesDb
      .selectFrom('WhatsAppInstances')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .execute()

    expect(instances).toHaveLength(0)
  })
})
