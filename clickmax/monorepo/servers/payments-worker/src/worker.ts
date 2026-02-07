import { tp } from '@clickmax/api-utils'
import { PaymentsWorker } from '@clickmax/payments-core'
import { Env } from './util/environment.js'

export const workerPlugin = tp(async (scope) => {
  const worker = new PaymentsWorker(
    scope.clickmaxDb,
    scope.paymentsDb,
    scope.productsDb,
    scope.crmDb,
    scope.apiDb,
    scope.affiliatesDb,
    scope.redis,
    Env,
    scope.dispatcher,
    scope.paymentsServices,
    scope.redis,
    scope.queues,
    scope.log,
  )

  scope.addHook('onClose', async () => {
    await worker[Symbol.asyncDispose]()
  })
})
