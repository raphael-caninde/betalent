import fp from 'fastify-plugin'
import { Queue } from 'bullmq'
import { createRequire } from 'node:module'

const kJobs = Symbol('kJobs')
const kQueue = Symbol('kQueue')
const require = createRequire(import.meta.url)

const { createBullBoard } = require('@bull-board/api')
const { BullMQAdapter } = require('@bull-board/api/bullMQAdapter')
const { FastifyAdapter } = require('@bull-board/fastify')

export default fp(async function(scope, options) {
  class QueueJobs {
    [kJobs] = {}

    constructor(queue, jobs) {
      this[kQueue] = queue
      for (const [key, config] of Object.entries(jobs)) {
        this[kJobs][key] = new Queue(
          `${this[kQueue]}:${key}`,
          {
            connection: options.connection || scope.redis.bullmq,
            ...options.prefix && {
              prefix: `{${options.prefix}}`,
            },
            ...config,
          },
        )
        this[kJobs][`${key}.`] = new Queue(
          `${this[kQueue]}.${key}`,
          {
            connection: options.connection || scope.redis.bullmq,
            ...options.prefix && {
              prefix: `{${options.prefix}}`,
            },
            ...config,
          },
        )
      }
    }

    get jobs() {
      return this[kJobs]
    }

    getByKey(key) {
      return this[kJobs][key]
    }

    add(key, data, config) {
      const TEN_SECONDS = 1000 * 10
      const jobConfig = {
        attempts: 3,
        backoff: TEN_SECONDS,
        removeOnComplete: 5000,
        ...config,
      }
      return this.getByKey(key).add(`${this[kQueue]}.${key}`, data, jobConfig)
    }

    async removeRepeatableByKey(key) {
      const queueInstance = this.getByKey(key)
      const repeatableJobs = await queueInstance.getRepeatableJobs()

      const promises = []
      for (const queue of repeatableJobs) {
        promises.push(queueInstance.removeRepeatableByKey(queue.key))
      }
      await Promise.all(promises)
    }
  }

  scope.decorate('queues', Object.fromEntries(
    Object.entries(options.queues)
      .sort(({ queue: a }, { queue: b }) => a > b ? -1 : 1)
      .map(([queue, jobs]) => {
        return [queue, new QueueJobs(queue, jobs)]
      }),
  ))

  if (options.bullBoard) {
    const serverAdapter = new FastifyAdapter()

    createBullBoard({
      queues: Object.values(scope.queues)
        .map(queue =>
          Object.values(queue.jobs).map(queue => new BullMQAdapter(queue)),
        ).flat(),
      serverAdapter,
    })

    serverAdapter.setBasePath('/-/queues')

    await scope.register(serverAdapter.registerPlugin(), { prefix: '/-/queues' })

    scope.addHook('onRequest', async(req, reply) => {
      if (req.url.includes('/-/queues') && !req.session?.user?.template) {
        return reply.redirect('/')
      }
    })
  }
})
