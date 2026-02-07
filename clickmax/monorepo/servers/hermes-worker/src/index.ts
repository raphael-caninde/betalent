import { isMainThread } from 'node:worker_threads'
import { sentryOnChild } from '@clickmax/sentry'
import avvio from 'avvio'
import pino from 'pino'
import { closePlugin } from './close.js'
import { databasePlugin } from './db.js'
import { eventsPlugin } from './events.js'
import { medicusPlugin } from './medicus.js'
import { redisPlugin } from './redis.js'
import { Env } from './util/environment.js'
import type { HermesWorkers } from './util/types.js'
import { workerPlugin } from './worker.js'

// Ensures this file is not executed in test context
if (Env.CLICKMAX_ENV === 'test') {
  throw new Error('This file should not be executed in test context')
}

// Ensures this file is not executed in worker context
if (!isMainThread) {
  throw new Error('This file should not be executed in worker context')
}

const app = avvio({
  log: pino({
    level: Env.CLICKMAX_LOG_LEVEL,
    onChild(child) {
      sentryOnChild(child)
    },
  }),
} as HermesWorkers)

app.use(closePlugin)
app.use(redisPlugin)
app.use(databasePlugin)
app.use(eventsPlugin)
app.use(workerPlugin)
app.use(medicusPlugin)

await app.ready()
