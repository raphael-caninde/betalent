import { tp } from '@clickmax/api-utils'
import { type CoreServices, createCoreServices } from '@clickmax/payments-core'

declare module 'fastify' {
  interface FastifyInstance {
    paymentsServices: CoreServices
  }
}

export const servicePlugin = tp(async (scope) => {
  const getDispatcher = () => scope.dispatcher

  scope.decorate(
    'paymentsServices',
    createCoreServices(
      scope.clickmaxDb,
      scope.paymentsDb,
      scope.productsDb,
      scope.affiliatesDb,
      scope.s3,
      scope.redis,
      scope.log,
      scope.queues,
      scope.funnelsDb,
      scope.crmDb,
      scope.apiDb,
      scope.flowsDb,
      getDispatcher,
    ),
  )
})
