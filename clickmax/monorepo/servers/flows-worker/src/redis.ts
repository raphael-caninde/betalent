import { CMConstants } from '@clickmax/constants'
import type { Plugin } from 'avvio'
import { Redis } from 'ioredis'
import { Env } from './util/environment.js'
import type { FlowWorkers } from './util/types.js'

export const redisPlugin: Plugin<void, FlowWorkers> = async (instance) => {
  instance.redis = new Redis(Env.CLICKMAX_REDIS_URL, CMConstants.Db.DefaultRedisOptions)

  instance.onClose(async () => {
    await instance.redis.disconnect()
  })

  const logger = instance.log.child({ name: 'Redis' })

  instance.redis.on('error', (error) => {
    logger.error(error)
  })

  instance.redis.on('connect', () => {
    logger.info('Connected to Redis')
  })
}
