import { randomUUID } from 'node:crypto'
import { tunneledFastify } from '@clickmax/sish'
import { deferred } from 'fast-defer'
import { nanoid } from 'nanoid'
import urlJoin from 'url-join'
import { expect, test } from 'vitest'
import { hermesDb } from '../../util/databases.js'
import { TestEnv } from '../../util/enviroments.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

test('send whatsapp message with button', async () => {
  await using setup = await testSetup('simple individual whatsapp button message')

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const buttonId1 = nanoid(16)
  const buttonId2 = nanoid(16)

  const randomNumber = Math.random()

  const replied = deferred<any>()

  await using server = await tunneledFastify(
    async (app) => {
      // simulação de um webhook qualquer
      app.post('/callback_teste/:randomId', async (req: any) => {
        expect(+req.params.randomId).toBe(randomNumber)
        replied.resolve({
          body: req.body,
          query: req.query,
        })
      })
    },
    setup.logger,
    true,
  )

  const { https: tunnelHttpsUrl } = await server.sish
  setup.config.VITE_HERMES_API_BASE_URL = tunnelHttpsUrl.toString()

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

  const [lead] = await createFakeLeads(ownerId, projectId, 1, {
    telephone: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_PHONE_TARGET,
  })

  const message = await setup.services.messages.createMessage(
    {
      mode: 'individual',
      platform: 'whatsapp',
      service: 'individual',
      leadIds: [],
      listIds: [],
      contents: [
        {
          order: 0,
          content: 'button body message',
          format: 'button',
          buttons: [
            {
              id: buttonId2,
              browserUrl: 'https://clickmax.io',
              label: 'teste click 2',
            },
            {
              id: buttonId1,
              label: 'teste click',
            },
          ],
        },
        {
          order: 1,
          content: 'other message',
          format: 'text',
        },
      ],
      whatsappInstanceAllocationId: allocation.id,
    },
    ownerId,
  )

  expect(message).toBeDefined()
  expect(message.contents).toHaveLength(2)
  expect(message.whatsappInstanceAllocationId).toBe(allocation.id)
  expect(message.lastSentAt).toBeNull()

  await setup.services.messages.isValidMessageToSend(message)
  await setup.sender.sendMessage(message, [], {
    [lead!.id]: {
      replyWebhook: urlJoin(tunnelHttpsUrl.toString(), 'callback_teste', randomNumber.toString()),
    },
  })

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

  // Simula os status
  await setup.services.hooks.whatsapp.handleMessageStatus({
    instanceId: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_INSTANCE_ID!,
    ids: messageInstances.map((m) => m.lastContentSentId!),
    momment: new Date().getMilliseconds(),
    status: 'SENT',
  })

  await setup.services.hooks.whatsapp.handleMessageStatus({
    instanceId: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_INSTANCE_ID!,
    ids: messageInstances.map((m) => m.lastContentSentId!),
    momment: new Date().getMilliseconds(),
    status: 'RECEIVED',
  })

  await setup.services.hooks.whatsapp.handleMessageStatus({
    instanceId: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_INSTANCE_ID!,
    ids: messageInstances.map((m) => m.lastContentSentId!),
    momment: new Date().getMilliseconds(),
    status: 'READ',
  })

  // simulates a webhook from zapi
  const textReply = await setup.services.hooks.whatsapp.handleMessageReceived(
    {
      instanceId: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_INSTANCE_ID!,
      messageId: 'asdfghmvouasdhfgbo' /* random id */,
      phone: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_PHONE_TARGET!,
      text: {
        message: 'hi this is a reply sent by the user',
      },
    },
    allocation.id,
    setup.logger,
  )
  expect(textReply).toBe(false)

  // simula o click no botao ( chamada do webhook do whatsapp )
  const buttonReply = await setup.services.hooks.whatsapp.handleMessageReceived(
    {
      instanceId: '123',
      messageId: '123',
      phone: TestEnv.CLICKMAX_HERMES_TEST_ZAPI_PHONE_TARGET,
      buttonReply: {
        buttonId: buttonId1,
        message: 'any message',
        referenceMessageId: '123123',
      },
    },
    allocation.id,
    null,
  )
  expect(buttonReply).toBe(true)

  await expect(replied).resolves.toEqual({
    body: {},
    query: { nextTargetKey: buttonId1 },
  })
})
