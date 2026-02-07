import { corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { CMConstants } from '@clickmax/constants'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { funnelsKyselyPlugin } from '@clickmax/models/funnels'
import { productsKyselyPlugin } from '@clickmax/models/products'
import { queuesPlugin } from '@clickmax/queues'
import fastifyCookie from '@fastify/cookie'
import fastifyRedis from '@fastify/redis'
import FastifySensible from '@fastify/sensible'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'
import Errors from './util/errors.js'

export const backendPlugin = tp(async (app) => {
  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Funnels',
  })

  await app.register(FastifySensible)

  await app.register(fastifyCookie)

  // Adds Kysely databases
  await app.register(apiKyselyPlugin, Env)
  await app.register(funnelsKyselyPlugin, Env)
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

  await app.register(authorizePlugin, Env)

  await app.register(Errors)

  await app.register(queuesPlugin, {
    queues: {
      page: {
        publishToS3: true,
        publishV2: true,
      },
    },
  })

  // Adds services
  app.register(servicePlugin)

  // App routes
  app.register(routesPlugin)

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
      async apiDb(ctx) {
        await sql`SELECT 1`.execute(ctx.apiDb)
      },
      async productsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.productsDb)
      },
      async funnelsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.funnelsDb)
      },
      async redis(ctx) {
        await ctx.redis.ping()
      },
    },
  })
})
