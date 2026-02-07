import { tp } from '@clickmax/api-utils'
import { CronJob } from 'cron'
import type { FastifyInstance } from 'fastify'
import { advancedLeadEmailValidationJob } from './handlers/advanced-lead-email-validation.job.js'
import { leadBirthdayJob } from './handlers/lead-birthday.job.js'

export interface CronJobOptions {
  cronTime: string
  jobHandler: (ctx: FastifyInstance) => Promise<any>
}

/** @internal */
export const handlers = [
  {
    cronTime: '*/30 * * * * *',
    jobHandler: advancedLeadEmailValidationJob,
  },
  {
    cronTime: '0 0 * * *',
    jobHandler: leadBirthdayJob,
  },
] as const satisfies CronJobOptions[]

async function cronJobFactory(scope: FastifyInstance) {
  for (const handler of handlers) {
    const job = CronJob.from({
      cronTime: handler.cronTime,
      start: true,
      timeZone: 'America/Sao_Paulo',
      onTick: async () => {
        try {
          await handler.jobHandler(scope)
        } catch (error) {
          scope.log.error(error, `JOB ERROR - [${handler.jobHandler.name}]`)
        }
      },
    })

    job.start()
  }
}

export const cronJobPlugin = tp(cronJobFactory)
