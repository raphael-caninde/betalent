import '@clickmax/environment'

import { fileURLToPath } from 'node:url'

import Fastify from 'fastify'
import FastifySensible from '@fastify/sensible'

import { eventsKyselyPlugin } from '@clickmax/events-models'
import { eventsPlugin } from './events.js'

const __dirname = fileURLToPath(new URL(import.meta.url))

export async function getServer() {
  const server = Fastify({
    trustProxy: true,
    logger: {
      transport: (!isProd || !isStaging) && {
        target: '@fastify/one-line-logger',
        options: {
          colorize: true,
          hideObject: false,
        },
      },
    },
  })

  await server.register(FastifySensible)

  // test
  await server.register(eventsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // adds events
  await server.register(eventsPlugin)

  server.get('/health', (req, reply) => {
    const uptime = Math.floor(process.uptime())
    const ONE_DAY = 60 * 60 * 24

    reply.send({
      ok: true,
      debug: req.query.debug
        ? {
            pid: process.pid,
            uptime: `${Math.floor(uptime / ONE_DAY)} ${(new Date(uptime * 1000)).toISOString().slice(11, 19)}`,
          }
        : undefined,
    })
  })

  return server
}

/* istanbul ignore next */
if (process.argv[1] === __dirname) {
  const server = await getServer()
  await server.listen({
    port: env.CLICKMAX_EVENTS_PORT ?? 3009,
    host: env.CLICKMAX_EVENTS_HOST ?? 'localhost',
  })
}
