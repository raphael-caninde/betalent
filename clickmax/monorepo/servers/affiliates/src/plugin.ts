import { corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { eventsPluginFactory } from '@clickmax/base-events'
import { CMConstants } from '@clickmax/constants'
import { affiliatesKyselyPlugin } from '@clickmax/models/affiliates'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { editorKyselyPlugin } from '@clickmax/models/editor'
import { eventsKyselyPlugin } from '@clickmax/models/events'
import { flowsKyselyPlugin } from '@clickmax/models/flows'
import { funnelsKyselyPlugin } from '@clickmax/models/funnels'
import { paymentsKyselyPlugin } from '@clickmax/models/payments'
import { productsKyselyPlugin } from '@clickmax/models/products'
import { storagePlugin } from '@clickmax/storage'
import FastifyCookie from '@fastify/cookie'
import fastifyRedis from '@fastify/redis'
import FastifySensible from '@fastify/sensible'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { createDispatcher } from './events/index.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'
import OutsiderAuthorize from './util/outsiderAuthorize.js'

export const affiliatesBackendPlugin = tp(async (app) => {
  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Affiliates',
  })

  await app.register(FastifySensible)

  // Adds Kysely databases
  await app.register(affiliatesKyselyPlugin, Env)
  await app.register(apiKyselyPlugin, Env)
  await app.register(editorKyselyPlugin, Env)
  await app.register(eventsKyselyPlugin, Env)
  await app.register(flowsKyselyPlugin, Env)
  await app.register(funnelsKyselyPlugin, Env)
  await app.register(paymentsKyselyPlugin, Env)
  await app.register(productsKyselyPlugin, Env)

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

  await app.register(FastifyCookie)

  await app.register(authorizePlugin, Env)

  await app.register(OutsiderAuthorize)

  await app.register(storagePlugin, Env)

  // Adds services
  await app.register(servicePlugin)

  // App routes
  await app.register(routesPlugin)

  // adds events
  await app.register(
    eventsPluginFactory({
      listen: true,
      factory: (scope) => createDispatcher(scope.eventsDb, scope.services, scope.log),
    }),
  )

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
      async affiliatesDb(ctx) {
        await sql`SELECT 1`.execute(ctx.affiliatesDb)
      },
      async apiDb(ctx) {
        await sql`SELECT 1`.execute(ctx.apiDb)
      },
      async editorDb(ctx) {
        await sql`SELECT 1`.execute(ctx.editorDb)
      },
      async eventsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.eventsDb)
      },
      async flowsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.flowsDb)
      },
      async funnelsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.funnelsDb)
      },
      async paymentsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.paymentsDb)
      },
      async productsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.productsDb)
      },
      async redis(ctx) {
        await ctx.redis.ping()
      },
    },
  })
})
