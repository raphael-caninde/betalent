import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { TestEnv } from '../../util/enviroments.js'
import { createFakeLeads } from '../../util/leads.js'
import { testSetup } from '../../util/setup.js'

test('Activates flow and create a instance when the correct event is emitted', async () => {
  await using setup = await testSetup('simple individual telegram message')

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const bot = await setup.services.telegram.registerTelegramBot(
    TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_BOT_TOKEN!,
    ownerId,
    false,
  )

  const leads = await createFakeLeads(ownerId, projectId, 1, {
    telegramId: TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID,
    botId: bot.id,
  })

  let message = await setup.services.messages.createMessage(
    {
      mode: 'individual',
      platform: 'telegram',
      service: 'individual',
      leadIds: leads.map((l) => l.id),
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
      ],
      telegramBotId: bot.id,
    },
    ownerId,
  )
  expect(message).toBeDefined()
  expect(message.contents).toHaveLength(2)
  expect(message.telegramBotId).toBe(bot.id)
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
})
