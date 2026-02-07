import { tp } from '@clickmax/api-utils'
import { JobDispatcher, JobTypes } from '@clickmax/payments-core'
import { Env } from '../util/environment.js'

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

  // Job to check for expired trials
  scope.addHook('onReady', async () => {
    await scope.jobDispatcher.sendJob({
      type: 'trial_expired',
      data: null,
      // Check every day at 8am
      cronTime: '0 0 8 * * *',
    })
  })

  scope.addHook('onReady', async () => {
    await scope.jobDispatcher.sendJob({
      type: 'pending_pix',
      data: null,
      // Check every hour
      cronTime: '0 0 * * * *',
    })
  })

  scope.addHook('onReady', async () => {
    await scope.jobDispatcher.sendJob({
      type: 'single_purchase_renewal',
      data: null,
      // Check every day at 8am
      cronTime: '0 0 8 * * *',
    })
  })

  scope.addHook('onReady', async () => {
    await scope.jobDispatcher.sendJob({
      type: JobTypes.plans_subscription_cancel_or_pause,
      data: null,
      // Check every day at 8am
      cronTime: '0 0 8 * * *',
    })
  })
})
