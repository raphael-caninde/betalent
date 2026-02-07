import { UserEmailUpdatedV1 } from '@clickmax/api-events'
import { Dispatcher } from '@clickmax/base-events'
import { HermesSendTemplateEmailV1 } from '@clickmax/hermes-events'
import type { EventsKyselyDb } from '@clickmax/models/events'
import { ProductDeletedV1, ProductUpdatedV1 } from '@clickmax/products-events'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import { Env } from '../util/environment.js'
import { UserEmailUpdatedV1Listener } from './user-email-update.js'

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: ProductsDispatcher
  }
}

export type ProductsDispatcher = ReturnType<typeof createDispatcher>

export interface DispatcherContext {
  productsServices: FastifyInstance['services']
  eventsDb: FastifyInstance['eventsDb']
  logger?: FastifyBaseLogger
}

export function createDispatcher(
  eventsDb: EventsKyselyDb,
  productsServices: FastifyInstance['services'],
  logger?: FastifyBaseLogger,
) {
  return new Dispatcher({
    events: [UserEmailUpdatedV1, ProductDeletedV1, ProductUpdatedV1, HermesSendTemplateEmailV1],
    handlers: [UserEmailUpdatedV1Listener],
    eventsDb,
    logger,
    serviceSlug: Env.CLICKMAX_PRODUCTS_EVENTS_SLUG,

    context: { productsServices, eventsDb, logger } as DispatcherContext,
  })
}
