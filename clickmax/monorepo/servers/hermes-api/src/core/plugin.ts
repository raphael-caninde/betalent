import { tp } from '@clickmax/api-utils'
import { MessageDispatcher } from '@clickmax/hermes-core'
import { Env } from '../util/environment.js'

declare module 'fastify' {
  interface FastifyInstance {
    messageDispatcher: MessageDispatcher
  }
}

export const corePlugin = tp(async (scope) => {
  scope.decorate(
    'messageDispatcher',
    new MessageDispatcher(scope.hermesDb, scope.crmDb, scope.log, Env, scope.redis),
  )

  scope.addHook('onClose', async () => {
    await scope.messageDispatcher[Symbol.asyncDispose]()
  })
})
