import { CMConstants } from '@clickmax/constants'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { FastifyBaseLogger } from 'fastify'
import type { HermesEventDispatcher } from '../../events/dispatcher.js'
import type { MessageService } from '../../index.js'
import type { HermesLogger } from '../../util/types.js'
import type {
  TelegramMessageWebhookPayloadSchema,
  TelegramWebhookMessageKeysSchema,
  TelegramWebhookMessageSchema,
} from './models.js'

export class TelegramHooks {
  static readonly hooksUrl = '/webhooks/telegram'

  constructor(
    private readonly hermesDb: HermesKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    private readonly dispatcher: HermesEventDispatcher,
    private readonly messageService: MessageService,
  ) {}

  // TODO: colocar `deliveredAt` e `visualizedAt`
  async handle(
    message: TelegramMessageWebhookPayloadSchema,
    botId: string,
    log: HermesLogger | null,
  ) {
    const messageKeys = Object.keys(message) as TelegramWebhookMessageKeysSchema[]

    for (const key of messageKeys) {
      const payload = message[key]
      if (!payload) return

      switch (key) {
        case 'message': {
          await this.#handleMessageReceive(payload as TelegramWebhookMessageSchema, botId, log)
          break
        }
        default: {
          log?.error({ botId, key }, 'Unknown key in message payload')
          break
        }
      }
    }
  }

  async #handleMessageReceive(
    message: TelegramWebhookMessageSchema,
    botId: string,
    log: FastifyBaseLogger | null,
  ) {
    // TODO: Adicionar suporte para mensagens de outros tipos
    if (!message.text) {
      log?.warn({ message, botId }, 'Received a non-text message from Telegram')
      return true
    }

    const lastMessage = await this.hermesDb
      .selectFrom('MessageInstances')
      .innerJoin('Messages', 'Messages.id', 'MessageInstances.messageId')
      .select([
        'MessageInstances.replyWebhook',
        'MessageInstances.webhookReplied',
        'MessageInstances.id',
        'Messages.ownerId',
      ])
      .where('channel', '=', message.chat.id.toString())
      .where('Messages.telegramBotId', '=', botId)
      // busca a primeira mensagem com reply webhook que não foi respondido ainda
      // dessa forma, conseguimos garantir que os webhooks de resposta são chamados
      // na ordem correta, pois o humano costuma responder primeiro a mensagem mais antiga
      .where('replyWebhook', 'is not', null)
      .where('webhookReplied', '=', false)
      .orderBy('queuedAt', 'asc')
      .executeTakeFirst()

    // Primeira mensagem para esse channel
    if (!lastMessage) {
      await this.#handleChatStart(message, botId, log)
    } else {
      await this.messageService.callReplyWebhook(
        lastMessage.id,
        lastMessage.replyWebhook!,
        message.text,
        null,
        lastMessage.ownerId,
        log,
      )
    }

    return true
  }

  /**
   * Cuida do /start e cria um possível lead
   */
  async #handleChatStart(
    message: TelegramWebhookMessageSchema,
    botId: string,
    log: HermesLogger | null,
  ) {
    const leadId = message.text?.match(CMConstants.Regex.captureUuid)?.[0]

    const bot = await this.hermesDb
      .selectFrom('TelegramBot')
      .select(['ownerId'])
      .where('id', '=', botId)
      .executeTakeFirstOrThrow()

    // busca por um lead com o mesmo leadId, se existente
    // ou pelo telegramId caso não ache o leadId
    let lead = await this.crmDb
      .selectFrom('Leads')
      .select(['Leads.id', 'Leads.telegramId'])
      .$if(!!leadId, (eb) => eb.where('id', '=', leadId!))
      .$if(!leadId, (eb) => eb.where('telegramId', '=', message.chat.id.toString()))
      .where('Leads.ownerId', '=', bot.ownerId)
      .executeTakeFirst()

    if (leadId && !lead) {
      log?.warn(
        { message, botId },
        'Received an invalid Lead.id in /start command from Telegram, creating a new lead',
      )
    }

    if (lead) {
      // Atualiza o telegramId caso seja diferente
      if (lead.telegramId !== message.chat.id.toString()) {
        await this.crmDb
          .updateTable('Leads')
          .where('id', '=', lead.id)
          .set('telegramId', message.chat.id.toString())
          .execute()
      }
    } else {
      const bot = await this.hermesDb
        .selectFrom('TelegramBot')
        .select(['ownerId'])
        .where('id', '=', botId)
        .executeTakeFirstOrThrow()

      lead = await this.crmDb
        .insertInto('Leads')
        .returning(['id', 'telegramId'])
        .values({ ownerId: bot.ownerId, telegramId: message.chat.id.toString() })
        .executeTakeFirstOrThrow()
    }

    // Sempre confirma que o lead pode conversar com este bot
    await this.hermesDb
      .insertInto('TelegramBotLead')
      .values({ botId, leadId: lead.id })
      .onConflict((eb) => eb.constraint('TelegramBotLead_pkey').doNothing())
      .execute()

    void this.dispatcher.dispatch(
      'hermes.telegram.chat.start.v1',
      { chatTid: message.chat.id.toString(), telegramBotId: botId, leadId: lead.id },
      { logger: log, mode: 'realtime' },
    )
  }
}
