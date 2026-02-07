import '@clickmax/environment'

import { fileURLToPath } from 'node:url'
import Database from '@bilhon/database'
import Queues from '@bilhon/queues'
import Redis from '@bilhon/redis'
import { queueSpecs } from '@clickmax/config'
import { eventsKyselyPlugin } from '@clickmax/events-models'

import FastifyFormBody from '@fastify/formbody'
import Fastify from 'fastify'
import FastifySensible from '@fastify/sensible'
import jsontypedef from 'jsontypedef'
import Authorize from './authorize.js'
import Utils from './utils/index.js'

import IncomingService from './services/incoming.js'
import IngestService from './services/ingest.js'
import OutgoingService from './services/outgoing.js'
import { crmProxy, iGamingProxy } from './services/proxies.js'
import WebhookService from './services/webhook.js'
import IoPayService from './services/iopay.js'
import PagarMeService from './services/pagarme.js'
import DomainsService from './services/domains.js'
import { eventsPluginFactory } from '@clickmax/base-events'
import { createDispatcher } from './events.js'
import { apiKyselyPlugin } from '@clickmax/api-models'

import EventEmitter from 'events'
EventEmitter.defaultMaxListeners = 44

const __dirname = fileURLToPath(new URL(import.meta.url))

export async function getServer() {
  /* istanbul ignore next */
  const scope = Fastify({
    trustProxy: true,
    logger: {
      transport: !['production', 'staging'].includes(env.CLICKMAX_ENV) && {
        target: '@fastify/one-line-logger',
        options: {
          colorize: true,
          hideObject: false,
        },
      },
    },
  })

  // test
  scope.decorate('schema', jsontypedef.schema)

  await scope.register(FastifySensible)

  await scope.register(Database, {
    connection: {
      host: env.CLICKMAX_DB_HOST,
      user: env.CLICKMAX_DB_USER,
      password: env.CLICKMAX_DB_PASSWORD,
      port: env.CLICKMAX_DB_PORT,
      database: env.CLICKMAX_WEBHOOKS_DB_DATABASE,
    },
  })
  await scope.register(eventsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })
  await scope.register(apiKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await scope.register(Utils)
  await scope.register(Redis, { url: env.CLICKMAX_WORKERS_REDIS_URL })
  await scope.register(Authorize)
  await scope.register(FastifyFormBody)

  await scope.register(Queues, {
    connection: scope.redis,
    prefix: 'clickmax',
    queues: queueSpecs,
  })

  // adds events
  await scope.register(
    eventsPluginFactory({
      listen: false,
      factory: scope => createDispatcher(scope.eventsDb, scope.log),
    }),
  )

  await Promise.all([
    scope.register(IncomingService, { prefix: '/api' }),
    scope.register(OutgoingService, { prefix: '/api' }),
    scope.register(WebhookService, { prefix: '/api' }),
    scope.register(IoPayService),
    scope.register(PagarMeService),
    scope.register(crmProxy),
    scope.register(IngestService),
    scope.register(iGamingProxy),
    scope.register(DomainsService, { prefix: '/webhook' }),
  ])

  return scope
}

/* istanbul ignore next */
if (process.argv[1] === __dirname) {
  const server = await getServer()
  await server.listen({
    port: env.CLICKMAX_WEBHOOKS_PORT ?? 3000,
    host: env.CLICKMAX_WEBHOOKS_HOST ?? 'localhost',
  })
}
