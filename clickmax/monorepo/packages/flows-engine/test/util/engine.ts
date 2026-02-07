import pino from 'pino'
import { FlowEngine } from '../../src/core/engine.js'
import { eventsDispatcherFactory } from '../../src/core/events.js'
import { FlowWorker, QueueDispatcher, QueueScheduler } from '../../src/index.js'
import type { ConfigurationSchema } from '../../src/util/configuration.js'
import { crmDb, eventsDb, flowsDb, redisDb } from './databases.js'

export async function testSetup(id: string, baseUrl = 'http://localhost:3000', debug = false) {
  const logger = debug
    ? pino({ level: 'trace', transport: { target: 'pino-pretty' } })
    : pino({ level: 'silent' })

  const eventId = Math.random().toString().substring(5)

  const config: ConfigurationSchema = {
    CLICKMAX_FLOWS_INSTANCES_PER_STEP: 4095,
    CLICKMAX_FLOWS_JOB_CONCURRENCY: 1,
    CLICKMAX_EVENTS_NORMAL_DELAY: 125,
    CLICKMAX_EVENTS_REALTIME_DELAY: 125,
    CLICKMAX_REDIS_FLOWS_NAMESPACE: id,
    CLICKMAX_FLOWS_EVENTS_NAMESPACE: eventId,
    CLICKMAX_FLOWS_API_BASE_URL: baseUrl,
    CLICKMAX_INTERNAL_HEADER: 'dev',
    CLICKMAX_INTERNAL_HEADER_OID: 'uuid',
    CLICKMAX_INTERNAL_SECRET: 'dev',
    CLICKMAX_HERMES_API_BASE_URL: baseUrl,
  }

  const queueDispatcher = new QueueDispatcher(config, redisDb, logger)
  await queueDispatcher.obliterate()

  const queueScheduler = new QueueScheduler(config, redisDb, logger)
  await queueScheduler.obliterate()

  const engine = new FlowEngine(
    flowsDb,
    crmDb,
    config,
    logger,
    eventsDb,
    redisDb,
    queueDispatcher,
    queueScheduler,
  )

  const worker = new FlowWorker(
    flowsDb,
    crmDb,
    redisDb,
    config,
    logger,
    eventsDispatcherFactory('api', flowsDb, eventsDb, logger),
    queueDispatcher,
  )

  const eventScourer = engine.getEventScourer()

  worker.setupListener()
  eventScourer.setupListener()

  return {
    eventId,
    engine,
    worker,
    eventScourer,
    queueDispatcher,
    queueScheduler,
    logger,
    async [Symbol.asyncDispose]() {
      await engine[Symbol.asyncDispose]()
      await worker[Symbol.asyncDispose]()
    },
  }
}
