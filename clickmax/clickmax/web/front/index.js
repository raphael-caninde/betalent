import '@clickmax/environment'

import { fileURLToPath } from 'node:url'
import Fastify from 'fastify'
import FastifyFormBody from '@fastify/formbody'
import FastifyRateLimite from '@fastify/rate-limit'

import Redis from '@bilhon/redis'
import Database from '@bilhon/database'
import Cookie from '@bilhon/cookie'
import Storage from '@bilhon/storage'
import Queues from '@bilhon/queues'
import { queueSpecs } from '@clickmax/config'
import { funnelsKyselyPlugin } from '@clickmax/funnels-models'
import { paymentsKyselyPlugin } from '@clickmax/payments-models'
import { eventsPluginFactory } from '@clickmax/base-events'
import { eventsKyselyPlugin } from '@clickmax/events-models'
import { affiliatesKyselyPlugin } from '@clickmax/affiliates-models'
import { crmKyselyPlugin } from '@clickmax/crm-models'

import Agent from './agent.js'
import Decorates from './decorates.js'
import Cloaker from './cloaker.js'
import Config from './config.js'
import Page from './page.js'
import Leads from './leads.js'
import Prepare from './prepare.js'
import { createDispatcher } from './events.js'
import fastifySensible from '@fastify/sensible'
import { createClient } from '@clickhouse/client'

import EventEmitter from 'events'
EventEmitter.defaultMaxListeners = 44

const __dirname = fileURLToPath(new URL(import.meta.url))

export async function getServer() {
  const server = Fastify({
    trustProxy: true,
    logger: {
      customLevels: { logger: 35 },
      level: 'logger',
      transport: !['production', 'staging'].includes(env.CLICKMAX_ENV) && {
        target: '@fastify/one-line-logger',
        options: {
          colorize: true,
          hideObject: false,
        },
      },
    },
  })

  await server.register(FastifyRateLimite, {
    max: 100,
    timeWindow: '1 minute',
  })

  await server.register(Agent)
  await server.register(Database, {
    connection: {
      host: env.CLICKMAX_DB_HOST,
      user: env.CLICKMAX_DB_USER,
      password: env.CLICKMAX_DB_PASSWORD,
      port: env.CLICKMAX_DB_PORT,
      database: env.CLICKMAX_DB_DATABASE,
      schema: 'api',
    },
    models: false,
  })

  await server.register(fastifySensible)

  await server.register(eventsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await server.register(funnelsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await server.register(paymentsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await server.register(affiliatesKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await server.register(crmKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // test
  const client = createClient({
    clickhouse_settings: {
      async_insert: 1,
      wait_for_async_insert: 1,
    },
    url: env.CLICKMAX_CLICKHOUSE_URL,
    username: env.CLICKMAX_CLICKHOUSE_USER,
    password: env.CLICKMAX_CLICKHOUSE_PASSWORD,
    database: env.CLICKMAX_ENV === 'staging' ? 'stage' : undefined, // prod uses default database
  })

  server.decorate('clickhouse', client)

  await server.register(
    eventsPluginFactory({
      listen: false,
      factory: scope => createDispatcher(scope.eventsDb, scope.log),
    }),
  )

  await server.register(Redis, {
    url: env.CLICKMAX_REDIS_URL,
  })

  await server.register(Redis, env.from.CLICKMAX_WORKERS_REDIS)

  await server.register(Storage, {
    accessKeyId: env.CLICKMAX_LIB_S3_KEY,
    secretAccessKey: env.CLICKMAX_LIB_S3_SECRET,
    region: env.CLICKMAX_LIB_S3_REGION,
    endpoint: env.CLICKMAX_LIB_S3_ENDPOINT,
    injections: {
      projects: { bucket: env.CLICKMAX_LIB_S3_PROJECTS, url: env.CLICKMAX_LIB_S3_URL_PROJECTS },
    },
  })

  await server.register(Queues, {
    bullBoard: true,
    prefix: 'clickmax',
    queues: queueSpecs,
  })

  await server.register(FastifyFormBody)
  await server.register(Cookie, {
    name: '_cm',
    replyName: 'cmCookie',
  })
  await server.register(Decorates)

  // GET
  await server.register(Prepare)
  await server.register(Config)
  await server.register(Cloaker)
  await server.register(Page)

  // POST
  await server.register(Leads)

  return server
}

/* istanbul ignore next */
if (process.argv[1] === __dirname) {
  const server = await getServer()
  await server.listen({
    port: env.CLICKMAX_FRONT_PORT ?? 3002,
    host: env.CLICKMAX_FRONT_HOST ?? 'localhost',
  })
}
