import { randomUUID } from 'node:crypto'
import { tunneledFastify } from '@clickmax/sish'
import { deferred } from 'fast-defer'
import urlJoin from 'url-join'
import { expect, test } from 'vitest'
import {
  TelegramHooks,
  TelegramMessageWebhookParamsSchema,
  TelegramMessageWebhookPayloadSchema,
} from '../../../src/index.js'
import { eventsDb } from '../../util/databases.js'
import { TestEnv } from '../../util/enviroments.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

// Para o teste de reply é necessário interação manual
// requerida ao responder a mensagem enviada no telegram
const runManualTest = false

test.runIf(runManualTest)('should receive a reply from telegram', async () => {
  await using setup = await testSetup('telegram webhook manual test')

  const randomNumber = Math.random()

  const replied = deferred<void>()

  await using server = await tunneledFastify(
    async (app) => {
      // porta de entrada de mensagens novas do telegram
      app.post(
        `${TelegramHooks.hooksUrl}/:botId`,
        {
          schema: {
            body: TelegramMessageWebhookPayloadSchema,
            params: TelegramMessageWebhookParamsSchema,
          },
        },
        async (req: any) =>
          setup.services.hooks.telegram.handle(req.body, req.params.botId, req.log),
      )

      // simulação de um webhook qualquer
      app.post('/reply/:randomId', async (req: any) => {
        expect(+req.params.randomId).toBe(randomNumber)
        replied.resolve()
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

  const [lead] = await createFakeLeads(ownerId, null, 1, {
    telegramId: TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID,
    botId: bot.id,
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
  await setup.sender.sendMessage(message, [], {
    [lead!.id]: {
      replyWebhook: urlJoin(tunnelHttpsUrl.toString(), 'reply', randomNumber.toString()),
    },
  })

  await replied

  const event = await eventsDb.selectFrom('Messages').selectAll().executeTakeFirstOrThrow()

  expect(event).toBeDefined()
  expect((event.payload as any).telegramBotId).toBe(bot.id)
  expect((event.payload as any).chatTid).toBe(TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID)
})
