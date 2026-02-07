import { BullMQAdapter, bullmqPlugin, corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { CMConstants } from '@clickmax/constants'
import { getAllRefSchemas } from '@clickmax/flows-elements'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { crmKyselyPlugin } from '@clickmax/models/crm'
import { eventsKyselyPlugin } from '@clickmax/models/events'
import { flowsKyselyPlugin } from '@clickmax/models/flows'
import { funnelsKyselyPlugin } from '@clickmax/models/funnels'
import { hermesKyselyPlugin } from '@clickmax/models/hermes'
import { productsKyselyPlugin } from '@clickmax/models/products'
import fastifyCookie from '@fastify/cookie'
import fastifyRedis from '@fastify/redis'
import fastifySensible from '@fastify/sensible'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { enginePlugin } from './engine/plugin.js'
import { eventsPlugin } from './events/plugin.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { Env } from './util/environment.js'

export const backendPlugin = tp(async (app) => {
  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Flows',
  })

  // Http errors
  await app.register(fastifySensible)

  // Adds Kysely databases
  await app.register(apiKyselyPlugin, Env)
  await app.register(crmKyselyPlugin, Env)
  await app.register(eventsKyselyPlugin, Env)
  await app.register(flowsKyselyPlugin, Env)
  await app.register(funnelsKyselyPlugin, Env)
  await app.register(hermesKyselyPlugin, Env)
  await app.register(productsKyselyPlugin, Env)

  await app.register(corsPlugin, Env)

  await app.register(fastifyRedis, {
    url: Env.CLICKMAX_REDIS_URL,
    ...CMConstants.Db.DefaultRedisOptions,
  })

  await app.register(fastifyCookie)

  // Auth routes
  await app.register(authorizePlugin, Env)

  // Flows elements schemas
  for (const schema of getAllRefSchemas()) {
    app.addSchema(schema)
  }

  // Adds engines
  await app.register(enginePlugin)

  // Adds events listeners
  await app.register(eventsPlugin)

  // BullMQ
  await app.register(bullmqPlugin, {
    name: 'Flows',
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    *getQueues(scope) {
      const queues = scope.engine.getQueues()

      for (const description in queues) {
        yield new BullMQAdapter(queues[description as 'instances'], {
          description,
        })
      }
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
      async flowsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.flowsDb)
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
      async productsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.productsDb)
      },
      async eventsDb(ctx) {
        await sql`SELECT 1`.execute(ctx.eventsDb)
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
