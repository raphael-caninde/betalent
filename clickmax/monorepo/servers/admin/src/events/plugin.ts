import { Dispatcher, eventsPluginFactory } from '@clickmax/base-events'
import { HermesSendTemplateEmailV1 } from '@clickmax/hermes-events'
import { CheckoutInternalV1 } from '@clickmax/payments-events'
import type { FastifyInstance } from 'fastify'

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: AdminDispatcher
  }
}

export type AdminDispatcher = ReturnType<typeof factory>

const factory = (scope: FastifyInstance) =>
  new Dispatcher({
    events: [CheckoutInternalV1, HermesSendTemplateEmailV1] as const,
    handlers: [],
    eventsDb: scope.eventsDb,
    logger: scope.log.child({ name: 'dispatcher' }),
    serviceSlug: 'admin',
    context: scope,
  })

export const eventsPlugin = eventsPluginFactory({
  listen: false,
  factory,
})
