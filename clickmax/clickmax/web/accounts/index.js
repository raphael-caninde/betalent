import '@clickmax/environment'

import { fileURLToPath } from 'node:url'

import Fastify from 'fastify'
import FastifyCors from '@fastify/cors'
import FastifySensible from '@fastify/sensible'
import jsontypedef from 'jsontypedef'
import Authorize from './authorize.js'
import { apiKyselyPlugin } from '@clickmax/api-models'
import { paymentsKyselyPlugin } from '@clickmax/payments-models'
import { productsKyselyPlugin } from '@clickmax/products-models'
import Redis from '@bilhon/redis'
import lodash from 'lodash'
import Queues from '@bilhon/queues'
import { queueSpecs } from '@clickmax/config'

import AccessService from './services/access.js'

import EventEmitter from 'events'
EventEmitter.defaultMaxListeners = 44

const __dirname = fileURLToPath(new URL(import.meta.url))

export async function getServer() {
  const server = Fastify({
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

  server.decorate('schema', jsontypedef.schema)
  server.decorate('lodash', lodash)

  await server.register(FastifyCors, {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
    credentials: true,
  })

  await server.register(FastifySensible)

  await server.register(Redis, {
    url: env.CLICKMAX_REDIS_URL,
  })

  await server.register(Redis, env.from.CLICKMAX_WORKERS_REDIS)

  // Payments DB plugin
  await server.register(paymentsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // test
  // Products DB plugin
  await server.register(productsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // Api DB plugin
  await server.register(apiKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await server.register(Queues, {
    prefix: 'clickmax',
    queues: queueSpecs,
  })

  await server.register(Authorize)

  /**
   *
   * @param {import('fastify').FastifyRequest} req
   * @param {import('fastify').FastifyReply} reply
   * @returns
   */
  server.get('/health', (req, reply) => {
    const uptime = Math.floor(process.uptime())
    const ONE_DAY = 60 * 60 * 24

    reply.send({
      ok: true,
      debug: req.query.debug
        ? {
            pid: process.pid,
            uptime: `${Math.floor(uptime / ONE_DAY)} ${new Date(uptime * 1000).toISOString().slice(11, 19)}`,
          }
        : undefined,
    })
  })

  await Promise.all([server.register(AccessService, { prefix: '/api' })])

  return server
}

/* istanbul ignore next */
if (process.argv[1] === __dirname) {
  const server = await getServer()
  await server.listen({
    port: env.CLICKMAX_ACCOUNTS_PORT ?? 3008,
    host: env.CLICKMAX_ACCOUNTS_HOST ?? 'localhost',
  })
}
