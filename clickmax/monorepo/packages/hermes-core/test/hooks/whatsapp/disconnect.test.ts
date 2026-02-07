import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { getMessagesQueue, getMessagesQueueCount } from '../../../src/providers/whatsapp/zapi.js'
import { hermesDb } from '../../util/databases.js'
import { TestEnv } from '../../util/enviroments.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

// o teste precisa dos registros de instancia e allocation
// podemos rodar sem ter um numero alocado pois a fila e o send-message
// funciona sem um numero conectado
test.skip('whatsapp disconnect instance', async () => {
  await using setup = await testSetup('whatsapp disconnect instance')

  const ownerId = randomUUID()
  const [lead] = await createFakeLeads(ownerId, null, 1, {
    telephone: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_PHONE_TARGET,
  })

  const instance = await hermesDb
    .insertInto('WhatsAppInstances')
    .values({
      instanceZid: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_INSTANCE_ID!,
      credentials: {
        zApiSecurityToken: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_SECURITY_TOKEN!,
        zApiToken: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_TOKEN!,
      },
      ownerId,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const allocation = await hermesDb
    .insertInto('WhatsAppInstanceAllocations')
    .values({
      instanceId: instance.id,
      ownerId: ownerId,
      phoneNumber: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_PHONE_NUMBER!,
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const message = await setup.services.messages.createMessage(
    {
      mode: 'individual',
      platform: 'whatsapp',
      service: 'individual',
      leadIds: [lead!.id],
      listIds: [],
      contents: [
        {
          content: 'TEST disconnect queue',
          format: 'text',
          delayMessage: 15,
          order: 1,
        },
      ],
      whatsappInstanceAllocationId: allocation.id,
    },
    ownerId,
  )

  {
    const zapiQueue = await getMessagesQueueCount(instance, null)
    expect(zapiQueue).toBe(0)
  }

  await setup.services.messages.isValidMessageToSend(message)
  void setup.sender.sendMessage(message, [], {})

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.messageId === message.id) {
      break
    }
  }

  const messageInstances = await hermesDb
    .selectFrom('MessageInstances')
    .selectAll()
    .where('messageId', '=', message.id)
    .execute()

  expect(messageInstances).toHaveLength(1)
  expect(messageInstances[0]?.sentAt).toBeDefined()

  {
    const zapiQueue = await getMessagesQueue(instance, null)
    expect(zapiQueue).toHaveLength(1)
  }

  // Simula o webhook de disconnect
  await setup.services.hooks.whatsapp.handleDisconnected(allocation.id, null, null)

  {
    const disconnectedAllocation = await hermesDb
      .selectFrom('WhatsAppInstanceAllocations')
      .where('WhatsAppInstanceAllocations.id', '=', allocation.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(disconnectedAllocation.finalizedAt).toBeDefined()

    const zapiQueue = await getMessagesQueue(instance, null)
    expect(zapiQueue).toHaveLength(0)

    const messageInstance = await hermesDb
      .selectFrom('MessageInstances')
      .where('MessageInstances.messageId', '=', message.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(messageInstance.deliveredAt).toBeNull()
    expect(messageInstance.sentAt).toBeNull()
    expect(messageInstance.status).toBe('queued')
  }
})
