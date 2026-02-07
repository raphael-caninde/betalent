import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { crmDb, hermesDb } from '../util/databases.js'
import { TestEnv } from '../util/enviroments.js'
import { createFakeLeads } from '../util/leads.js'
import { testSetup } from '../util/setup.js'

test('Ensure no leads are duplicated', async () => {
  await using setup = await testSetup('no duplicated leads')

  const ownerId = randomUUID()

  const telegramBot = await setup.services.telegram.registerTelegramBot(
    TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_BOT_TOKEN,
    ownerId,
    false,
  )

  const leads = await createFakeLeads(ownerId, null, 9, {
    telegramId: TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID,
    botId: telegramBot.id,
  })

  const [list012, list456] = await crmDb
    .insertInto('Lists')
    .values([
      {
        ownerId,
        name: 'list 0 1 2',
        description: '',
        filter: { includes: [leads[0]!.id, leads[1]!.id, leads[2]!.id] },
      },
      {
        ownerId,
        name: 'list 4 5 6',
        description: '',
        filter: { includes: [leads[4]!.id, leads[5]!.id, leads[6]!.id] },
      },
    ])
    .returningAll()
    .execute()

  const message = await setup.services.messages.createMessage(
    {
      mode: 'individual',
      platform: 'telegram',
      service: 'broadcast',
      listIds: [list012!.id],
      leadIds: [leads[2]!.id, leads[3]!.id, leads[4]!.id],
      telegramBotId: telegramBot.id,
      contents: [
        {
          format: 'text',
          content: 'Duplicated Leads Chat for: {name}',
          order: 0,
        },
      ],
    },
    ownerId,
  )

  await setup.services.messages.isValidMessageToSend(message)
  void setup.sender.sendMessage(message, [list456!.id], {
    [leads[2]!.id]: {},
    [leads[3]!.id]: {
      replyWebhook: 'TEST-URL-IGNORE 3',
    },
    [leads[4]!.id]: {
      replyWebhook: 'TEST-URL-IGNORE 4r',
    },
    // não incluso em lista
    [leads[7]!.id]: {
      replyWebhook: 'TEST-URL-IGNORE 7',
    },
  })

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.messageId === message.id) {
      break
    }
  }

  const instances = await hermesDb
    .selectFrom('MessageInstances')
    .where('messageId', '=', message.id)
    .selectAll()
    .orderBy('leadId', 'asc')
    .execute()

  expect(instances).toHaveLength(8)

  expect(instances).toMatchObject([
    {
      leadId: leads[0]!.id,
      status: 'sent',
    },
    {
      leadId: leads[1]!.id,
      status: 'sent',
    },
    {
      leadId: leads[2]!.id,
      status: 'sent',
    },
    {
      leadId: leads[3]!.id,
      replyWebhook: 'TEST-URL-IGNORE 3',
      status: 'sent',
    },
    {
      leadId: leads[4]!.id,
      replyWebhook: 'TEST-URL-IGNORE 4r',
      status: 'sent',
    },
    {
      leadId: leads[5]!.id,
      status: 'sent',
    },
    {
      leadId: leads[6]!.id,
      status: 'sent',
    },
    {
      leadId: leads[7]!.id,
      replyWebhook: 'TEST-URL-IGNORE 7',
      status: 'sent',
    },
  ])
})
