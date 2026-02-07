import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { TestEnv } from '../../util/enviroments.js'
import { testServices } from '../../util/setup.js'

test('telegram chat link', async () => {
  const services = testServices('telegram chat link')

  const ownerId = randomUUID()

  const bot = await services.telegram.registerTelegramBot(
    TestEnv.CLICKMAX_HERMES_TEST_TELEGRAM_BOT_TOKEN!,
    ownerId,
    false,
  )

  await expect(services.telegram.getTelegramStartChatLink(bot.id, ownerId)).resolves.toBe(
    `https://t.me/${bot.username}`,
  )

  const leadId = randomUUID()
  await expect(services.telegram.getTelegramStartChatLink(bot.id, ownerId, leadId)).resolves.toBe(
    `https://t.me/${bot.username}?start=${leadId}`,
  )
})
