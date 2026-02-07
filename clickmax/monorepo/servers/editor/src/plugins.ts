import { corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { CMConstants } from '@clickmax/constants'
import { affiliatesKyselyPlugin } from '@clickmax/models/affiliates'
import { editorKyselyPlugin } from '@clickmax/models/editor'
import { paymentsKyselyPlugin } from '@clickmax/models/payments'
import { productsKyselyPlugin } from '@clickmax/models/products'
import { queuesPlugin } from '@clickmax/queues'
import { storagePlugin } from '@clickmax/storage'
import fastifyCookie from '@fastify/cookie'
import fastifyRedis from '@fastify/redis'
import fastifySensible from '@fastify/sensible'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'

export const editorBackendPlugin = tp(async (app) => {
  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Editor',
  })

  await app.register(fastifySensible)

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

  await app.register(storagePlugin, Env)

  // Adds Kysely databases
  await app.register(affiliatesKyselyPlugin, Env)
  await app.register(editorKyselyPlugin, Env)
  await app.register(paymentsKyselyPlugin, Env)
  await app.register(productsKyselyPlugin, Env)

  await app.register(fastifyCookie)

  await app.register(authorizePlugin, Env)

  await app.register(queuesPlugin, {
    queues: {
      page: {
        publishToS3: true,
        publishV2: true,
      },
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
      async editorDb(ctx) {
        await sql`SELECT 1`.execute(ctx.editorDb)
      },
      async paymentsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.paymentsDb)
      },
      async productsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.productsDb)
      },
      async affiliatesDb(ctx) {
        await sql`SELECT 1`.execute(ctx.affiliatesDb)
      },
      async redis(ctx) {
        await ctx.redis.ping()
      },
    },
  })
})
