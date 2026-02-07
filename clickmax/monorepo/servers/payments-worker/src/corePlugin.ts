import { tp } from '@clickmax/api-utils'
import { JobDispatcher } from '@clickmax/payments-core'
import { Env } from './util/environment.js'

declare module 'fastify' {
  interface FastifyInstance {
    jobDispatcher: JobDispatcher
  }
}
export const corePlugin = tp(async (scope) => {
  scope.decorate('jobDispatcher', new JobDispatcher(scope.log, Env, scope.redis))

  scope.addHook('onClose', async () => {
    await scope.jobDispatcher[Symbol.asyncDispose]()
  })
})
