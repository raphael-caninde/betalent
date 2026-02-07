import { Dispatcher, eventsPluginFactory } from '@clickmax/base-events'
import {
  HermesEmailDeliveredV1,
  HermesEmailFailedV1,
  HermesEmailOpenedV1,
  HermesSendTemplateEmailV1,
  HermesTelegramChatStartV1,
  HermesWhatsappChatStartV1,
  HermesWhatsappInstanceConnectedV1,
  HermesWhatsappInstanceDisconnectedV1,
  HermesWhatsappRegisterInstanceV1,
  HermesWhatsappUnregisterInstanceV1,
} from '@clickmax/hermes-events'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { EventsKyselyDb } from '@clickmax/models/events'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type {
  FastifyBaseLogger,
  FastifyPluginCallback,
  FastifyTypeProviderDefault,
  RawServerDefault,
} from 'fastify'
import { type ConfigurationSchema, EmailService } from '../index.js'
import type { HermesLogger } from '../util/types.js'
import { HermesRegisterWhatsappInstanceListener } from './listeners/register-instance.js'
import { HermesSendTemplateEmailV1Listener } from './listeners/send-template-email.js'
import { HermesUnRegisterWhatsappInstanceListener } from './listeners/unregister-instance.js'
import { HermesWhatsappInstanceDisconnectedListener } from './listeners/whatsapp-disconnected.js'

export type HermesEventDispatcher = ReturnType<typeof createDispatcher>

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: HermesEventDispatcher
  }
}

export type HermesEventDispatcherContext = {
  eventsDb: EventsKyselyDb
  hermesDb: HermesKyselyDb
  apiDb: ApiKyselyDb
  config: ConfigurationSchema
  emailService: EmailService
  logger: HermesLogger | null
}

export function createDispatcher(
  eventsDb: EventsKyselyDb,
  hermesDb: HermesKyselyDb,
  apiDb: ApiKyselyDb,
  config: ConfigurationSchema,
  logger: HermesLogger | null,
  mode: 'api' | 'worker',
) {
  return new Dispatcher({
    events: [
      HermesEmailDeliveredV1,
      HermesEmailFailedV1,
      HermesEmailOpenedV1,
      HermesTelegramChatStartV1,
      HermesSendTemplateEmailV1,
      HermesWhatsappChatStartV1,
      HermesWhatsappInstanceConnectedV1,
      HermesWhatsappInstanceDisconnectedV1,
      HermesWhatsappRegisterInstanceV1,
      HermesWhatsappUnregisterInstanceV1,
    ] as const,
    handlers:
      mode === 'api'
        ? [
            HermesRegisterWhatsappInstanceListener,
            HermesSendTemplateEmailV1Listener,
            HermesUnRegisterWhatsappInstanceListener,
            HermesWhatsappInstanceDisconnectedListener,
          ]
        : [],
    eventsDb: eventsDb,
    logger: logger?.child({ name: 'EventListener' }),
    serviceSlug: mode === 'api' ? 'hermes' : 'hermes-worker',
    context: {
      apiDb: apiDb,
      config: config,
      emailService: new EmailService(config, hermesDb, apiDb),
      eventsDb: eventsDb,
      hermesDb: hermesDb,
      logger: logger,
    },
  })
}

export const eventsPlugin: FastifyPluginCallback<
  { config: ConfigurationSchema; mode: 'api' | 'worker' },
  RawServerDefault,
  FastifyTypeProviderDefault,
  FastifyBaseLogger
> = eventsPluginFactory({
  listen: true,
  factory(scope, pluginOptions) {
    return createDispatcher(
      scope.eventsDb,
      scope.hermesDb,
      scope.apiDb,
      pluginOptions.config,
      scope.log,
      pluginOptions.mode,
    )
  },
})
