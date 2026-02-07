import { Dispatcher } from '@clickmax/base-events'
import fp from 'fastify-plugin'

export const eventsPlugin = fp(async(scope) => {
  scope.decorate('dispatcher', createDispatcher(scope.eventsDb, scope.log))

  scope.addHook('onReady', async() => {
    await scope.dispatcher.registerService()
  })
})

export function createDispatcher(
  eventsDb,
  logger,
) {
  return new Dispatcher({
    events: [],
    handlers: [],
    eventsDb,
    serviceSlug: 'events',
    logger,
    context: {},
  })
}
