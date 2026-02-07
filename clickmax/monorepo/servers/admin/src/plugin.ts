import { corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { CMConstants } from '@clickmax/constants'
import { affiliatesKyselyPlugin } from '@clickmax/models/affiliates'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { clickmaxKyselyPlugin } from '@clickmax/models/clickmax'
import { crmKyselyPlugin } from '@clickmax/models/crm'
import { eventsKyselyPlugin } from '@clickmax/models/events'
import { hermesKyselyPlugin } from '@clickmax/models/hermes'
import { paymentsKyselyPlugin } from '@clickmax/models/payments'
import { productsKyselyPlugin } from '@clickmax/models/products'
import FastifyCookie from '@fastify/cookie'
import fastifyRedis from '@fastify/redis'
import FastifySensible from '@fastify/sensible'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { eventsPlugin } from './events/plugin.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'

export const adminBackendPlugin = tp(async (app) => {
  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Admin',
  })

  // Http errors
  await app.register(FastifySensible)

  // Adds Kysely databases
  await app.register(clickmaxKyselyPlugin, Env)
  await app.register(eventsKyselyPlugin, Env)
  await app.register(affiliatesKyselyPlugin, Env)
  await app.register(apiKyselyPlugin, Env)
  await app.register(crmKyselyPlugin, Env)
  await app.register(hermesKyselyPlugin, Env)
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
      async affiliatesDb(ctx) {
        await sql`SELECT 1`.execute(ctx.affiliatesDb)
      },
      async apiDb(ctx) {
        await sql`SELECT 1`.execute(ctx.apiDb)
      },
      async crmDb(ctx) {
        await sql`SELECT 1`.execute(ctx.crmDb)
      },
      async hermesDb(ctx) {
        await sql`SELECT 1`.execute(ctx.hermesDb)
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
