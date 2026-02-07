import { tp } from '@clickmax/api-utils'
import type { QueueOptions } from 'bullmq'
import type { FastifyPluginCallback } from 'fastify'
import { QueueJobs } from './jobs.js'
import type { FastifyQueues, QueueNames, QueuesConfig } from './types.js'

export type QueuesPluginOptions = {
  /** @default scope.redis.bullmq */
  connection?: QueueOptions['connection']
  /** @default 'clickmax' */
  prefix?: string | null
  queues: QueuesConfig
}

declare module 'fastify' {
  interface FastifyInstance {
    queues: FastifyQueues
  }
}

export const queuesPlugin: FastifyPluginCallback<QueuesPluginOptions> = tp(
  async (
    scope,
    {
      //@ts-expect-error - will be present at runtime
      connection = scope.redis.bullmq,
      prefix = 'clickmax',
      queues,
    }: QueuesPluginOptions,
  ) => {
    scope.decorate('queues', {} as FastifyQueues)

    for (const key of Object.keys(queues)) {
      scope.queues[key as keyof QueueNames] = new QueueJobs(
        key,
        queues[key as keyof QueueNames],
        connection,
        scope.log.child({ queue: key }),
        prefix || undefined,
      )
    }
  },
  {
    name: '@clickmax/queues',
    fastify: '5.x',
  },
)
