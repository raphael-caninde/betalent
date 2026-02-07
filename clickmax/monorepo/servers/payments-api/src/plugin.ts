import { BullMQAdapter, bullmqPlugin, corsPlugin, openApiPlugin, tp } from '@clickmax/api-utils'
import { authorizePlugin } from '@clickmax/auth'
import { CMConstants } from '@clickmax/constants'
import { affiliatesKyselyPlugin } from '@clickmax/models/affiliates'
import { apiKyselyPlugin } from '@clickmax/models/api'
import { clickmaxKyselyPlugin } from '@clickmax/models/clickmax'
import { crmKyselyPlugin } from '@clickmax/models/crm'
import { eventsKyselyPlugin } from '@clickmax/models/events'
import { flowsKyselyPlugin } from '@clickmax/models/flows'
import { funnelsKyselyPlugin } from '@clickmax/models/funnels'
import { paymentsKyselyPlugin } from '@clickmax/models/payments'
import { productsKyselyPlugin } from '@clickmax/models/products'
import { eventsPlugin, JobTypesKeys } from '@clickmax/payments-core'
import { queuesPlugin } from '@clickmax/queues'
import { storagePlugin } from '@clickmax/storage'
import FastifyCookie from '@fastify/cookie'
import FastifyMultipart from '@fastify/multipart'
import FastifyRateLimit from '@fastify/rate-limit'
import fastifyRedis from '@fastify/redis'
import { fastifySensible } from '@fastify/sensible'
import { idempotencyAsPlugin } from '@node-idempotency/fastify'
import { RedisStorageAdapter } from '@node-idempotency/storage-adapter-redis'
import { sql } from 'kysely'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'
import { corePlugin } from './core/plugin.js'
import { routesPlugin } from './routes.js'
import { servicePlugin } from './services.js'
import { cmCookiePlugin } from './util/cookie.js'
import { Env } from './util/environment.js'
import { allowExceedingRateLimit } from './util/rate-limit.js'

export const paymentsBackendPlugin = tp(async (app) => {
  // Adds OpenAPI support
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Payments',
  })

  // Http errors
  await app.register(fastifySensible)

  // Adds Kysely databases
  await app.register(clickmaxKyselyPlugin, Env)
  await app.register(affiliatesKyselyPlugin, Env)
  await app.register(apiKyselyPlugin, Env)
  await app.register(crmKyselyPlugin, Env)
  await app.register(eventsKyselyPlugin, Env)
  await app.register(flowsKyselyPlugin, Env)
  await app.register(funnelsKyselyPlugin, Env)
  await app.register(paymentsKyselyPlugin, Env)
  await app.register(productsKyselyPlugin, Env)

  await app.register(corsPlugin, Env)

  // Redis connection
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

  await app.register(queuesPlugin, {
    queues: {
      webhook: {
        outgoingIngest: true,
      },
      plan: {
        outsiderSubscription: true,
        tictoSubscription: true,
      },
      email: {
        bankAccountRegister: true,
        checkoutFailed: true,
        magicLogin: true,
        overdueBoleto: true,
        pixExpired: true,
        purchaseCredit: true,
        purchasePix: true,
        purchaseReceipt: true,
        purchaseRefund: true,
        purchaseTicket: true,
        requestTransfer: true,
        sendDeliverables: true,
        subscriptionCanceled: true,
        subscriptionCreated: true,
      },
    },
  })

  await app.register(FastifyCookie)

  await app.register(authorizePlugin, Env)

  await app.register(FastifyMultipart, {
    attachFieldsToBody: true,
  })

  const redisStorageAdapter = new RedisStorageAdapter({
    url: Env.CLICKMAX_REDIS_URL,
  })
  await redisStorageAdapter.connect()

  const medicusRoute = '/-/health'

  await app.register(FastifyRateLimit, {
    max: 3000,
    timeWindow: '30 minute',
    allowList: (request) =>
      Env.CLICKMAX_ENV === 'test' ||
      Env.CLICKMAX_ENV === 'development' ||
      request.url === medicusRoute ||
      allowExceedingRateLimit(request),
  })

  //@ts-expect-error
  await app.register(idempotencyAsPlugin, {
    storage: { adapter: RedisStorageAdapter },
    cacheKeyPrefix: '{clickmax-payments}:idempotency',
  })

  // Adds engines
  await app.register(corePlugin)

  // Adds services
  await app.register(servicePlugin)

  // Adds cm cookie
  await app.register(cmCookiePlugin)

  // Events plugin
  await app.register(eventsPlugin, {
    config: Env,
    mode: 'api',
    jobDispatcher: app.jobDispatcher,
  })

  // BullMQ
  await app.register(bullmqPlugin, {
    name: 'Payments Api',
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    *getQueues(scope) {
      for (const type of JobTypesKeys) {
        yield new BullMQAdapter(scope.jobDispatcher.queues[type], {
          description: type,
        })
      }
    },
  })

  // App routes
  await app.register(routesPlugin)

  // Health check plugin
  await app.register(fastifyMedicusPlugin, {
    debug: Env.CLICKMAX_ENV !== 'production' || app.hasInternalHeader,
    route: {
      url: medicusRoute,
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
