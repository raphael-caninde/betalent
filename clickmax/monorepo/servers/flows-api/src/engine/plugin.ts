import { tp } from '@clickmax/api-utils'
import { FlowEngine } from '@clickmax/flows-engine'
import { Env } from '../util/environment.js'

declare module 'fastify' {
  interface FastifyInstance {
    engine: FlowEngine
  }
}

export const enginePlugin = tp(async (scope) => {
  scope.decorate(
    'engine',
    new FlowEngine(scope.flowsDb, scope.crmDb, Env, scope.log, scope.eventsDb, scope.redis),
  )

  scope.addHook('onClose', async () => {
    await scope.engine[Symbol.asyncDispose]()
  })
})
