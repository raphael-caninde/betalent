import pino from 'pino'
import { createDispatcher } from '../../src/events/dispatcher.js'
import { createCoreServices, HermesWorker, MessageDispatcher } from '../../src/index.js'
import type { ConfigurationSchema } from '../../src/util/configuration.js'
import { apiDb, clickmaxDb, crmDb, eventsDb, hermesDb, redisDb } from './databases.js'
import { TestEnv } from './enviroments.js'

export function createEnv(CLICKMAX_REDIS_HERMES_NAMESPACE: string): ConfigurationSchema {
  return {
    ...TestEnv,
    CLICKMAX_ENV: 'test',
    CLICKMAX_HERMES_JOB_CONCURRENCY: 8,
    CLICKMAX_MAIL_FROM_CONTATO: 'contato@clickmax.io',
    CLICKMAX_REDIS_HERMES_NAMESPACE: CLICKMAX_REDIS_HERMES_NAMESPACE,
    VITE_HERMES_API_BASE_URL: 'http://localhost',
  }
}

export async function testSetup(id: string, debug = false) {
  const logger = pino({ level: debug ? 'trace' : 'error', transport: { target: 'pino-pretty' } })

  const config = createEnv(id)

  const eventDispatcher = createDispatcher(eventsDb, hermesDb, apiDb, config, logger, 'api')

  await eventDispatcher.registerService()

  const sender = new MessageDispatcher(hermesDb, crmDb, logger, config, redisDb)
  await sender.obliterate()

  const worker = new HermesWorker(hermesDb, crmDb, redisDb, config, eventDispatcher, logger)
  const services = createCoreServices(
    config,
    hermesDb,
    clickmaxDb,
    apiDb,
    crmDb,
    redisDb,
    eventDispatcher,
  )

  worker.setupListener()

  return {
    sender,
    worker,
    services,
    logger: logger.child({ name: 'Test' }),
    config,
    async [Symbol.asyncDispose]() {
      await sender[Symbol.asyncDispose]()
      await worker[Symbol.asyncDispose]()
    },
  }
}

// para o teste do telegram poder funcionar devemos passar uma baseUrl Válida (https e nao pode ser localhost)
export function testServices(id: string) {
  const config = createEnv(id)

  const eventDispatcher = createDispatcher(eventsDb, hermesDb, apiDb, config, null, 'api')

  return createCoreServices(config, hermesDb, clickmaxDb, apiDb, crmDb, redisDb, eventDispatcher)
}
