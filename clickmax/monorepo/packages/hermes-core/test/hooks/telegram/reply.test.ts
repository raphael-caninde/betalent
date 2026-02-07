import { randomUUID } from 'node:crypto'
import { tunneledFastify } from '@clickmax/sish'
import { deferred } from 'fast-defer'
import urlJoin from 'url-join'
import { expect, test } from 'vitest'
import { randomRange } from '../../../src/util/math.js'
import { crmDb, hermesDb } from '../../util/databases.js'
import { TestEnv } from '../../util/enviroments.js'
import { testSetup } from '../../util/setup.js'

test('ensures replyWebhook is working', async () => {
  await using setup = await testSetup('telegram webhook reply')

  const randomNumber = Math.random()

  const replied = deferred<any>()

  await using server = await tunneledFastify(
    async (app) => {
      // simulação de um webhook qualquer
      app.post('/reply/:randomId', async (req: any) => {
        expect(+req.params.randomId).toBe(randomNumber)
        replied.resolve(req.body)
      })
    },
    setup.logger,
    true,
  )

  const ownerId = randomUUID()

  const { https: tunnelHttpsUrl } = await server.sish
  setup.config.VITE_HERMES_API_BASE_URL = tunnelHttpsUrl.toString()

  const bot = await setup.services.telegram.registerTelegramBot(
    TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_BOT_TOKEN!,
    ownerId,
    tunnelHttpsUrl.toString(),
  )

  // Começa um chat para registrar no TelegramBotLeads
  // e criar o lead
  for (const _ of [1, 2, 3]) {
    // testa mandar varios /start para ter certeza que não vai criar varios leads
    await setup.services.hooks.telegram.handle(
      {
        message: {
          chat: { id: +TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID },
          message_id: randomRange(1000000, 1000000_000),
          text: '/start    ',
        },
      },
      bot.id,
      setup.logger,
    )
  }

  // Confirma que o lead foi criado
  const botLeads = await hermesDb
    .selectFrom('TelegramBotLead')
    .selectAll()
    .where('TelegramBotLead.botId', '=', bot.id)
    .execute()

  expect(botLeads).toHaveLength(1)

  const leadId = botLeads[0]!.leadId

  const leads = await crmDb
    .selectFrom('Leads')
    .select(['id', 'telegramId'])
    .where('ownerId', '=', ownerId)
    .execute()

  expect(leads).toHaveLength(1)

  expect(leads[0]).toStrictEqual({
    id: leadId,
    telegramId: TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID,
  })

  const message = await setup.services.messages.createMessage(
    {
      mode: 'individual',
      platform: 'telegram',
      service: 'individual',
      leadIds: [],
      listIds: [],
      contents: [
        {
          content: 'TEST REPLY {name} {email}',
          format: 'text',
          order: 0,
        },
      ],
      telegramBotId: bot.id,
    },
    ownerId,
  )

  await setup.services.messages.isValidMessageToSend(message)
  void setup.sender.sendMessage(message, [], {
    [leadId]: {
      replyWebhook: urlJoin(tunnelHttpsUrl.toString(), 'reply', randomNumber.toString()),
    },
  })

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.messageId === message.id) {
      break
    }
  }

  // simulates a webhook from telegram
  await setup.services.hooks.telegram.handle(
    {
      message: {
        chat: { id: +TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID },
        message_id: randomRange(1000000, 1000000_000),
        text: 'hi this is a reply sent by the user',
      },
    },
    bot.id,
    setup.logger,
  )

  await expect(replied).resolves.toStrictEqual({ reply: 'hi this is a reply sent by the user' })
})
