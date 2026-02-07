import { CMConstants } from '@clickmax/constants'
import type { Plugin } from 'avvio/index.js'
import { Redis } from 'ioredis'
import { Env } from './util/environment.js'
import type { HermesWorkers } from './util/types.js'

export const redisPlugin: Plugin<void, HermesWorkers> = async (instance) => {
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
