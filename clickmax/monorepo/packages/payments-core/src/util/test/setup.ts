import { createStorageS3 } from '@clickmax/storage'
import type { FastifyInstance } from 'fastify'
import pino from 'pino'
import { createDispatcher } from '../../events/dispatcher.js'
import { JobDispatcher } from '../../queue/dispatcher.js'
import { PaymentsWorker } from '../../queue/worker.js'
import { createCoreServices } from '../../services.js'
import {
  affiliatesDb,
  apiDb,
  crmDb,
  db,
  eventsDb,
  flowsDb,
  funnelDb,
  paymentsDb,
  productsDb,
  redisDb,
} from './databases.js'
import { TestEnv } from './environment.js'
import { queues as mockQueues } from './queues.js'

function createEnv(CLICKMAX_REDIS_PAYMENTS_NAMESPACE: string) {
  return {
    ...TestEnv,
    CLICKMAX_ENV: 'test' as const,
    CLICKMAX_PAYMENTS_JOB_CONCURRENCY: 5,
    CLICKMAX_REDIS_PAYMENTS_NAMESPACE: CLICKMAX_REDIS_PAYMENTS_NAMESPACE,
    VITE_HERMES_API_BASE_URL: 'http://localhost',
  }
}

export async function testSetup(
  id: string,
  redis = redisDb,
  queues?: FastifyInstance['queues'],
  logger: FastifyInstance['log'] = pino({ level: 'error', transport: { target: 'pino-pretty' } }),
  debug = false,
) {
  const _logger = pino({ level: debug ? 'trace' : 'error', transport: { target: 'pino-pretty' } })

  const config = createEnv(id)

  const sender = new JobDispatcher(logger, config, redisDb)
  await sender.obliterate()

  const { storage, s3Client, cfClient } = createStorageS3(config)

  let eventDispatcher: ReturnType<typeof createDispatcher>
  const getDispatcher = () => eventDispatcher

  const services = createCoreServices(
    db,
    paymentsDb,
    productsDb,
    affiliatesDb,
    storage,
    redis,
    logger ?? _logger,
    queues,
    funnelDb,
    crmDb,
    apiDb,
    flowsDb,
    getDispatcher,
  )

  eventDispatcher = createDispatcher(
    db,
    eventsDb,
    paymentsDb,
    productsDb,
    config,
    logger,
    'api',
    services,
    sender,
  )
  await eventDispatcher.registerService()

  const worker = new PaymentsWorker(
    db,
    paymentsDb,
    productsDb,
    crmDb,
    apiDb,
    affiliatesDb,
    redisDb,
    config,
    eventDispatcher,
    services,
    redis,
    queues || (mockQueues as unknown as FastifyInstance['queues']),
    logger,
  )

  worker.setupListener()

  return {
    services,
    sender,
    worker,
    logger: logger.child({ name: 'Test' }),
    config,
    eventDispatcher,
    async [Symbol.asyncDispose]() {
      await sender[Symbol.asyncDispose]()
      await worker[Symbol.asyncDispose]()
      s3Client.destroy()
      cfClient.destroy()
    },
  }
}
