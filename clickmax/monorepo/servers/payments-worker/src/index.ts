import { isMainThread } from 'node:worker_threads'
import { CMConstants } from '@clickmax/constants'
import { affiliatesKyselyPlugin } from '@clickmax/models/affiliates'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { clickmaxKyselyPlugin } from '@clickmax/models/clickmax'
import { crmKyselyPlugin } from '@clickmax/models/crm'
import { eventsKyselyPlugin } from '@clickmax/models/events'
import { funnelsKyselyPlugin } from '@clickmax/models/funnels'
import { paymentsKyselyPlugin } from '@clickmax/models/payments'
import { productsKyselyPlugin } from '@clickmax/models/products'
import { eventsPlugin } from '@clickmax/payments-core'
import { queuesPlugin } from '@clickmax/queues'
import { Sentry, sentryOnChild } from '@clickmax/sentry'
import { storagePlugin } from '@clickmax/storage'
import fastifyRedis from '@fastify/redis'
import FastifySensible from '@fastify/sensible'
import { fastify } from 'fastify'
import { closePlugin } from './close.js'
import { corePlugin } from './corePlugin.js'
import { medicusPlugin } from './medicus.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'
import { workerPlugin } from './worker.js'

// Ensures this file is not executed in test context
if (Env.CLICKMAX_ENV === 'test') {
  throw new Error('This file should not be executed in test context')
}

// Ensures this file is not executed in worker context
if (!isMainThread) {
  throw new Error('This file should not be executed in worker context')
}

// Initialize Fastify
const app = fastify({
  trustProxy: true,
  disableRequestLogging: Sentry.isEnabled(),
  logger: {
    level: Env.CLICKMAX_LOG_LEVEL,
    onChild: sentryOnChild,
  },
})

// Handler for uncaught exceptions
Sentry.setupFastifyErrorHandler(app)

// Close
app.register(closePlugin)

await app.register(FastifySensible)

// Redis connection
await app.register(fastifyRedis, {
  url: Env.CLICKMAX_REDIS_URL,
  ...CMConstants.Db.DefaultRedisOptions,
})

await app.register(fastifyRedis, {
  url: Env.CLICKMAX_WORKERS_REDIS_URL,
  namespace: Env.CLICKMAX_WORKERS_REDIS_NAMESPACE,
  ...CMConstants.Db.DefaultRedisOptions,
})

// Databases
await app.register(clickmaxKyselyPlugin, Env)

await app.register(apiKyselyPlugin, Env)

await app.register(paymentsKyselyPlugin, Env)

await app.register(productsKyselyPlugin, Env)

await app.register(affiliatesKyselyPlugin, Env)

await app.register(eventsKyselyPlugin, Env)

await app.register(funnelsKyselyPlugin, Env)

await app.register(crmKyselyPlugin, Env)

// S3
await app.register(storagePlugin, Env)

// Queue
await app.register(queuesPlugin, {
  queues: {
    webhook: {
      outgoingIngest: true,
    },
    plan: {
      outsiderSubscription: true,
      tictoSubscription: true,
    },
    email: {
      bankAccountRegister: true,
      checkoutFailed: true,
      magicLogin: true,
      overdueBoleto: true,
      pixExpired: true,
      purchaseCredit: true,
      purchasePix: true,
      purchaseReceipt: true,
      purchaseRefund: true,
      purchaseTicket: true,
      requestTransfer: true,
      sendDeliverables: true,
      subscriptionCanceled: true,
      subscriptionCreated: true,
    },
  },
})

// Services
app.register(servicePlugin)

// Job Dispatcher
app.register(corePlugin)

// Events plugin
await app.register(eventsPlugin, {
  config: Env,
  mode: 'api', // não era pra ser worker?
  jobDispatcher: app.jobDispatcher,
})

app.register(medicusPlugin)

// Worker
app.register(workerPlugin)

await app.ready()
