import { UserCreatedV1, UserMobileNotifyV1 } from '@clickmax/api-events'
import { Dispatcher, eventsPluginFactory } from '@clickmax/base-events'
import { HermesSendTemplateEmailV1 } from '@clickmax/hermes-events'
import { CheckoutInternalV1 } from '@clickmax/payments-events'
import type { FastifyInstance } from 'fastify'
import { UserMobileNotifyV1Listener } from './listeners/user-mobile-notify.js'

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: TemisDispatcher
  }
}

export type TemisDispatcher = ReturnType<typeof factory>

const factory = (scope: FastifyInstance) =>
  new Dispatcher({
    events: [
      CheckoutInternalV1,
      HermesSendTemplateEmailV1,
      UserCreatedV1,
      UserMobileNotifyV1,
    ] as const,
    handlers: [UserMobileNotifyV1Listener],
    eventsDb: scope.eventsDb,
    logger: scope.log.child({ name: 'dispatcher' }),
    serviceSlug: 'temis',
    context: scope,
  })

export const eventsPlugin = eventsPluginFactory({
  listen: true,
  factory,
})
