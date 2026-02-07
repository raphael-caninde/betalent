import { UserCreatedV1, UserEmailUpdatedV1 } from '@clickmax/api-events'
import { Dispatcher } from '@clickmax/base-events'
import { HermesSendTemplateEmailV1 } from '@clickmax/hermes-events'
import type { EventsKyselyDb } from '@clickmax/models/events'
import { SellerCreatedV1 } from '@clickmax/payments-events'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import { SellerCreatedV1Listener } from './seller-created.js'
import { UserCreatedV1Listener } from './user-created.js'
import { UserEmailUpdatedV1Listener } from './user-email-update.js'

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: AffiliatesDispatcher
  }
}

export type AffiliatesDispatcher = ReturnType<typeof createDispatcher>

export interface DispatcherContext {
  affiliatesServices: FastifyInstance['services']
  eventsDb: FastifyInstance['eventsDb']
  logger?: FastifyBaseLogger
}

export function createDispatcher(
  eventsDb: EventsKyselyDb,
  affiliatesServices: FastifyInstance['services'],
  logger?: FastifyBaseLogger,
) {
  return new Dispatcher({
    events: [SellerCreatedV1, UserCreatedV1, UserEmailUpdatedV1, HermesSendTemplateEmailV1],
    handlers: [SellerCreatedV1Listener, UserCreatedV1Listener, UserEmailUpdatedV1Listener],
    eventsDb,
    logger,
    serviceSlug: 'affiliates',
    context: { affiliatesServices, eventsDb, logger } as DispatcherContext,
  })
}
