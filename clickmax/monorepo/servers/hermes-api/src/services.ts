import { tp } from '@clickmax/api-utils'
import { type CoreServices, createCoreServices } from '@clickmax/hermes-core'
import { Env } from './util/environment.js'

declare module 'fastify' {
  interface FastifyInstance {
    coreServices: CoreServices
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'coreServices',
    createCoreServices(
      Env,
      scope.hermesDb,
      scope.clickmaxDb,
      scope.apiDb,
      scope.crmDb,
      scope.redis,
      scope.dispatcher,
    ),
  )
})
