import { eventsKyselyPlugin } from '@clickmax/models/events'
import type { FastifyInstance } from 'fastify'
import fp from 'fastify-plugin'
import type { Dispatcher } from './dispatcher.js'

const EVENTSDB_PLUGIN_NAME: string = (eventsKyselyPlugin as any)[Symbol.for('fastify.display-name')]

/**
 * Options for the events plugin
 */
export interface EventsPluginOptions<C, O extends Record<never, never>> {
  /**
   * If the events service should also listen for events instead of only being able to dispatch them
   */
  listen: boolean

  /**
   * Creates a new dispatcher instance
   *
   * @example
   * ```ts
   * const factory = (scope: FastifyInstance, registerOptions: { noHandlers?: boolean }) =>
   *   new Dispatcher({
   *     events: [...],
   *     handlers: registerOptions.noHandlers ? [] : [...],
   *     eventsDb: scope.eventsDb,
   *     logger: scope.log.child({ name: 'dispatcher' }),
   *     serviceSlug: Env.CLICKMAX_CRM_EVENTS_SLUG,
   *     context: { crmServices: scope.crmServices },
   *   })
   * ```
   */
  factory(this: void, scope: FastifyInstance, options: O): Dispatcher<any[], C>
}

/**
 * Plugin that adds the dispatcher to the fastify instance
 */
export function eventsPluginFactory<O extends Record<never, never>, C = void>(
  options: EventsPluginOptions<C, O>,
) {
  // This could indeed be a pluginOptions, but it's in a factory style by design
  // to force the dev to follow the standard (creating interfaces and so on)
  return fp<O>(
    async (scope, pluginOptions) => {
      const dispatcher = options.factory(scope, pluginOptions)

      scope.decorate('dispatcher', dispatcher)

      scope.addHook('onReady', async () => {
        await dispatcher.registerService()

        if (options.listen) {
          dispatcher.startListener()
        }
      })

      if (options.listen) {
        scope.addHook('onClose', async () => {
          dispatcher.stopListener()
        })
      }
    },
    {
      name: 'eventsPlugin',
      fastify: '5.x',
      dependencies: [EVENTSDB_PLUGIN_NAME],
    },
  )
}
