import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { hermesDb } from '../../util/databases.js'
import { TestEnv } from '../../util/enviroments.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

test('Activates flow and create a instance when the correct event is emitted', async () => {
  await using setup = await testSetup('simple individual whatsapp message')

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const [lead] = await createFakeLeads(ownerId, projectId, 1, {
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

  let message = await setup.services.messages.createMessage(
    {
      mode: 'individual',
      platform: 'whatsapp',
      service: 'individual',
      leadIds: [lead!.id],
      listIds: [],
      contents: [
        {
          content: 'TEST Text {name} {email}',
          format: 'text',
          order: 0,
        },
        {
          // Link de uma imagem de teste
          content: 'https://placehold.co/600x400.png?text=Teste%20CX',
          format: 'image',
          order: 1,
        },
        {
          content:
            'https://projects.clickmax.dev/027f976f-8c0f-43e4-954c-c4894c13fee7/crm/uploads/42ebd717-28bf-4cab-acaf-fca405de3b78',
          format: 'file',
          fileExtension: 'application/pdf',
          fileName: 'test_pdf',
          order: 2,
        },
        {
          content:
            'https://projects.clickmax.dev/027f976f-8c0f-43e4-954c-c4894c13fee7/crm/uploads/b786d9b6-5410-4054-95fb-dddd47ce1ee5',
          format: 'file',
          fileExtension: 'text/csv',
          fileName: 'exampleCsv',
          order: 3,
        },
        {
          content:
            'https://projects.clickmax.dev/027f976f-8c0f-43e4-954c-c4894c13fee7/crm/uploads/a7133c6a-c465-4b12-8ee4-f943c29393d0',
          format: 'file',
          fileExtension: 'application/zip',
          // sem nome
          fileName: '',
          order: 4,
        },
      ],
      whatsappInstanceAllocationId: allocation.id,
    },
    ownerId,
  )

  expect(message).toBeDefined()
  expect(message.contents).toHaveLength(5)
  expect(message.whatsappInstanceAllocationId).toBe(allocation.id)
  expect(message.lastSentAt).toBeNull()

  await setup.services.messages.isValidMessageToSend(message)
  await setup.sender.sendMessage(message, [], [])

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.messageId === message.id) {
      break
    }
  }

  message = await setup.services.messages.getMessageById(message.id, ownerId)

  expect(message.lastSentAt).toBeDefined()

  const MessageInstances = await hermesDb
    .selectFrom('MessageInstances')
    .selectAll()
    .where('messageId', '=', message.id)
    .execute()

  expect(MessageInstances).toHaveLength(1)

  expect(MessageInstances[0]!.channel).toBe(lead!.telephone)
  expect(MessageInstances[0]!.lastContentSentId).toBeDefined()
  expect(MessageInstances[0]!.status).toBe('sent')
  expect(MessageInstances[0]!.sentAt).toBeDefined()

  expect(MessageInstances[0]!.visualizedAt).toBeNull()
  expect(MessageInstances[0]!.deliveredAt).toBeNull()
  expect(MessageInstances[0]!.failedAt).toBeNull()
})
