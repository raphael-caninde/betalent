import { eventsPluginFactory } from '@clickmax/base-events'
import { eventsDispatcherFactory, type FlowsDispatcher } from '@clickmax/flows-engine'
import type { FastifyInstance } from 'fastify'

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: FlowsDispatcher
  }
}

const factory = (scope: FastifyInstance) =>
  eventsDispatcherFactory('api', scope.flowsDb, scope.eventsDb, scope.log)

export const eventsPlugin = eventsPluginFactory({
  listen: true,
  factory,
})
