import type { HermesKyselyDb } from '@clickmax/models/hermes'
import { httpErrors } from '@fastify/sensible'
import { Bot } from 'grammy'
import { t } from 'try'
import joinUrl from 'url-join'
import type { ConfigurationSchema } from '../../util/configuration.js'
import { isHttps } from '../../util/webhooks.js'
import { TelegramHooks } from './hooks.js'

export class TelegramService {
  constructor(
    private readonly config: ConfigurationSchema,
    private readonly hermesDb: HermesKyselyDb,
  ) {}

  async getTelegramBots(ownerId: string) {
    return await this.hermesDb
      .selectFrom('TelegramBot')
      .select(['id', 'ownerId', 'telegramTid', 'username', 'createdAt'])
      .where('ownerId', '=', ownerId)
      .execute()
  }

  /**
   * Registra um bot do telegram. Use `false` como `baseUrl` para não registrar o webhook
   */
  async registerTelegramBot(
    apiToken: string,
    ownerId: string,
    baseUrl: string | false = this.config.VITE_HERMES_API_BASE_URL,
  ) {
    const bot = new Bot(apiToken)

    // Carrega os dados do bot.botInfo
    const [ok, , info] = await t(bot.api.getMe())

    if (!ok) {
      throw httpErrors.badRequest('Invalid telegram token')
    }

    const createdBot = await this.hermesDb
      .insertInto('TelegramBot')
      .returningAll()
      .values({
        ownerId,
        token: apiToken,
        telegramTid: info.id.toString(),
        username: info.username,
      })
      .executeTakeFirstOrThrow()

    if (isHttps(baseUrl)) {
      await bot.api.setWebhook(
        joinUrl(baseUrl, TelegramHooks.hooksUrl, encodeURIComponent(createdBot.id)),
        {
          // No momento só usamos o update de mensagens, porém mais eventos serão
          // necessários ao chegar mais funcionalidades
          allowed_updates: ['callback_query', 'message'],
        },
      )
    }

    return createdBot
  }

  /**
   * cria a url para um start chat de um bot do telegram
   */
  async getTelegramStartChatLink(botId: string, ownerId: string, leadId?: string) {
    const bot = await this.hermesDb
      .selectFrom('TelegramBot')
      .select(['username'])
      .where('id', '=', botId)
      .where('ownerId', '=', ownerId)
      .executeTakeFirstOrThrow()

    let base = `https://t.me/${bot.username}`

    if (leadId) {
      base += `?start=${leadId}`
    }

    return base
  }
}
