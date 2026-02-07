import type { ApiKyselyDb } from '@clickmax/models/api'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { Redis } from 'ioredis'
import { AnalyticsService } from './analytics/service.js'
import type { HermesEventDispatcher } from './events/dispatcher.js'
import { MessageService } from './messages/service.js'
import { EmailHooks } from './providers/email/hooks.js'
import { EmailService } from './providers/email/service.js'
import { TelegramHooks } from './providers/telegram/hooks.js'
import { TelegramService } from './providers/telegram/service.js'
import { WhatsappHooks } from './providers/whatsapp/hooks.js'
import { WhatsappService } from './providers/whatsapp/service.js'
import type { ConfigurationSchema } from './util/configuration.js'

export type CoreServices = ReturnType<typeof createCoreServices>

/**
 * Cria todos os serviços necessários para o funcionamento do sistema
 */
export function createCoreServices(
  config: ConfigurationSchema,
  hermesDb: HermesKyselyDb,
  clickmaxDb: ClickmaxKyselyDb,
  apiDb: ApiKyselyDb,
  crmDb: CrmKyselyDb,
  redis: Redis,
  eventDispatcher: HermesEventDispatcher,
) {
  const messagesService = new MessageService(hermesDb, clickmaxDb, config)

  const whatsappService = new WhatsappService(config, hermesDb, redis)
  const whatsappHook = new WhatsappHooks(config, eventDispatcher, hermesDb, crmDb, messagesService)

  const telegramService = new TelegramService(config, hermesDb)
  const telegramHook = new TelegramHooks(hermesDb, crmDb, eventDispatcher, messagesService)

  const emailService = new EmailService(config, hermesDb, apiDb)
  const emailHook = new EmailHooks(hermesDb, clickmaxDb, eventDispatcher)

  const analyticsService = new AnalyticsService(hermesDb, crmDb)

  return {
    whatsapp: whatsappService,
    telegram: telegramService,
    email: emailService,
    messages: messagesService,
    analytics: analyticsService,
    hooks: {
      whatsapp: whatsappHook,
      telegram: telegramHook,
      email: emailHook,
    },
  }
}
