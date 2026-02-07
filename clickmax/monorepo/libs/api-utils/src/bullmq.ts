import 'bullmq'
import { createBullBoard } from '@bull-board/api'
import type { BullMQAdapter } from '@bull-board/api/bullMQAdapter.js'
import { FastifyAdapter } from '@bull-board/fastify'
import type { ClickmaxEnvSchema } from '@clickmax/envs'
import type { FastifyInstance } from 'fastify'
import { tp } from './tp.js'

export interface BullMQPlugin {
  CLICKMAX_ENV: ClickmaxEnvSchema
  /**
   * @default '/-/queues'
   */
  basePath?: string

  /**
   * @example 'Hermes'
   */
  name: string

  /**
   * Returns all queues to be displayed on the BullBoard
   */
  getQueues(scope: FastifyInstance): Iterable<BullMQAdapter>
}

export { BullMQAdapter } from '@bull-board/api/bullMQAdapter.js'

/**
 * Plugin para adicionar o BullMQ ao BullBoard
 */
export const bullmqPlugin = tp<BullMQPlugin>(
  async (scope, options) => {
    const basePath = options.basePath ?? '/-/queues'

    const serverAdapter = new FastifyAdapter()

    const board = createBullBoard({
      queues: [],
      serverAdapter,
      options: {
        uiConfig: {
          boardTitle: `Clickmax - ${options.name}`,
          pollingInterval: {
            showSetting: true,
            forceInterval: 1,
          },
        },
      },
    })

    serverAdapter.setBasePath(basePath)

    for (const queue of options.getQueues(scope)) {
      board.addQueue(queue)
    }

    await scope.register(serverAdapter.registerPlugin(), {
      prefix: basePath,
      logLevel: 'silent',
    })

    if (options.CLICKMAX_ENV !== 'development') {
      await scope.addHook('onRequest', async (req, rep) => {
        if (
          req.url.startsWith(basePath) &&
          //@ts-expect-error - authorization stuff
          !req.session?.user?.template
        ) {
          return rep.callNotFound()
        }
      })
    }
  },
  {
    name: 'clickmaxBullMQ',
    fastify: '5.x',
  },
)
