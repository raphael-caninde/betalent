import { corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { clickHouseKyselyPlugin } from '@clickmax/clickhouse'
import { CMConstants } from '@clickmax/constants'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { clickmaxKyselyPlugin } from '@clickmax/models/clickmax'
import { crmKyselyPlugin } from '@clickmax/models/crm'
import { eventsKyselyPlugin } from '@clickmax/models/events'
import { flowsKyselyPlugin } from '@clickmax/models/flows'
import { funnelsKyselyPlugin } from '@clickmax/models/funnels'
import { hermesKyselyPlugin } from '@clickmax/models/hermes'
import { paymentsKyselyPlugin } from '@clickmax/models/payments'
import { productsKyselyPlugin } from '@clickmax/models/products'
import { queuesPlugin } from '@clickmax/queues'
import { storagePlugin } from '@clickmax/storage'
import fastifyCookie from '@fastify/cookie'
import fastifyMultipart from '@fastify/multipart'
import fastifyRedis from '@fastify/redis'
import fastifySensible from '@fastify/sensible'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { eventsPlugin } from './events/plugin.js'
import { cronJobPlugin } from './job/plugin.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'

declare module 'fastify' {
  interface FastifyRequest {
    // @bilhon/cookie
    _cm?: string
  }

  interface FastifyReply {
    // @bilhon/cookie
    cmCookie(): void
  }
}

export const crmBackendPlugin = tp(async (app) => {
  // Http errors
  await app.register(fastifySensible)

  // ClickHouse plugin
  await app.register(clickHouseKyselyPlugin, Env)

  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Crm',
  })

  // Adds Kysely databases
  await app.register(clickmaxKyselyPlugin, Env)
  await app.register(apiKyselyPlugin, Env)
  await app.register(crmKyselyPlugin, Env)
  await app.register(eventsKyselyPlugin, Env)
  await app.register(flowsKyselyPlugin, Env)
  await app.register(funnelsKyselyPlugin, Env)
  await app.register(hermesKyselyPlugin, Env)
  await app.register(paymentsKyselyPlugin, Env)
  await app.register(productsKyselyPlugin, Env)

  await app.register(fastifyCookie)

  await app.register(storagePlugin, Env)
  await app.register(corsPlugin, Env)

  await app.register(fastifyRedis, {
    url: Env.CLICKMAX_REDIS_URL,
    ...CMConstants.Db.DefaultRedisOptions,
  })

  await app.register(fastifyRedis, {
    url: Env.CLICKMAX_WORKERS_REDIS_URL,
    namespace: Env.CLICKMAX_WORKERS_REDIS_NAMESPACE,
    ...CMConstants.Db.DefaultRedisOptions,
  })

  await app.register(authorizePlugin, Env)

  await app.register(fastifyMultipart, {
    attachFieldsToBody: true,
  })

  await app.register(queuesPlugin, {
    queues: {
      webhook: {
        outgoingIngest: true,
      },
    },
  })

  // Adds events
  await app.register(cronJobPlugin)
  await app.register(eventsPlugin)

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
