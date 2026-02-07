import { BullMQAdapter, bullmqPlugin, corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { CMConstants } from '@clickmax/constants'
import { eventsPlugin } from '@clickmax/hermes-core'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { clickmaxKyselyPlugin } from '@clickmax/models/clickmax'
import { crmKyselyPlugin } from '@clickmax/models/crm'
import { eventsKyselyPlugin } from '@clickmax/models/events'
import { hermesKyselyPlugin, MessagePlatformKeys } from '@clickmax/models/hermes'
import fastifyCookie from '@fastify/cookie'
import fastifyRedis from '@fastify/redis'
import fastifySensible from '@fastify/sensible'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { corePlugin } from './core/plugin.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'

export const backendPlugin = tp(async (app) => {
  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Hermes',
  })

  // Http errors
  await app.register(fastifySensible)

  // Adds Kysely databases
  await app.register(apiKyselyPlugin, Env)
  await app.register(clickmaxKyselyPlugin, Env)
  await app.register(crmKyselyPlugin, Env)
  await app.register(eventsKyselyPlugin, Env)
  await app.register(hermesKyselyPlugin, Env)
  await app.register(corsPlugin, Env)

  // Redis connection
  await app.register(fastifyRedis, {
    url: Env.CLICKMAX_REDIS_URL,
    ...CMConstants.Db.DefaultRedisOptions,
  })

  await app.register(fastifyCookie)

  await app.register(authorizePlugin, Env)

  // Events plugin
  await app.register(eventsPlugin, {
    config: Env,
    mode: 'api',
  })

  // Core plugin
  await app.register(corePlugin)

  // BullMQ plugin
  await app.register(bullmqPlugin, {
    name: 'Hermes',
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    *getQueues(scope) {
      for (const platform of MessagePlatformKeys) {
        yield new BullMQAdapter(scope.messageDispatcher.queues[platform], {
          description: platform,
        })
      }

      yield new BullMQAdapter(scope.messageDispatcher.scheduledQueue)
    },
  })

  // Adds services
  await app.register(servicePlugin)

  // App routes
  await app.register(routesPlugin)

  // Health check plugin
  await app.register(fastifyMedicusPlugin, {
    debug: Env.CLICKMAX_ENV !== 'production' || app.hasInternalHeader,
    route: {
      url: '/-/health',
      schema: {
        hide: true,
      },
    },
    plugins: [nodeMedicusPlugin()],
    checkers: {
      async db(ctx) {
        await sql`SELECT 1`.execute(ctx.clickmaxDb)
      },
      async redis(ctx) {
        await ctx.redis.ping()
      },
    },
  })
})
