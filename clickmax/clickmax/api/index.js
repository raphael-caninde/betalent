import '@clickmax/environment'

import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import fp from 'fastify-plugin'
import FastifySensible from '@fastify/sensible'
import FastifySession from '@fastify/session'
import FastifyCookie from '@fastify/cookie'
import cors from '@fastify/cors'
import FastifyFormBody from '@fastify/formbody'

import jsontypedef from 'jsontypedef'
import lodash from 'lodash'
import bcrypt from 'bcrypt'
import { RedisStore } from 'connect-redis'

import Redis from '@bilhon/redis'
import Database from '@bilhon/database'
import Errors from './core/errors.js'
import Caching from './core/caching.js'
import Authorize from './core/authorize.js'
import BusinessRules from './core/businessRules.js'
import Admin from './core/admin.js'
import UpdateLastSeen from './core/updateLastSeen.js'
import Utils from './utils/index.js'
import PageServerCache from './pageServerCache.js'
import Storage from '@bilhon/storage'
import Entri from './core/entri.js'
import Queues from './core/queues.js'
import DynamoDB from '@bilhon/dynamodb'
import { queueSpecs } from '@clickmax/config'
import { eventsPluginFactory } from '@clickmax/base-events'
import { apiKyselyPlugin } from '@clickmax/api-models'
import { crmKyselyPlugin } from '@clickmax/crm-models'
import { eventsKyselyPlugin } from '@clickmax/events-models'
import { funnelsKyselyPlugin } from '@clickmax/funnels-models'
import { paymentsKyselyPlugin } from '@clickmax/payments-models'
import { productsKyselyPlugin } from '@clickmax/products-models'

import AdminService from './services/admin.js'
import AnalyticsService from './services/analytics.js'
import AuthService from './services/auth.js'
import CloakerService from './services/cloaker.js'
import CourseService from './services/course.js'
import DomainService from './services/domain.js'
import ExternalsService from './services/externals.js'
import FiltersService from './services/filters.js'
import FirstAccessService from './services/firstAccess.js'
import FunnelService from './services/funnel.js'
import LeadsService from './services/lead.js'
import ScriptService from './services/script.js'
import NewsletterService from './services/newsletter.js'
import PageEditorService from './services/pageEditor.js'
import PageService from './services/page.js'
import PagePackService from './services/pagePack.js'
import ProjectService from './services/project.js'
import UserService from './services/user.js'
import ValidationService from './services/validation.js'
import WebhookService from './services/webhook.js'
import PackService from './services/pack.js'
import { createDispatcher } from './events/index.js'
import MembersAreaService from './services/membersArea.js'
import keycloak from './core/keycloak.js'

import { createClient } from '@clickhouse/client'

import EventEmitter from 'node:events'
EventEmitter.defaultMaxListeners = 45

export default fp(async function ClickMaxAPI(scope) {
  await scope.register(cors, {
    origin(_, cb) {
      cb(null, true)
    },
    hook: 'onRequest',
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    hideOptionsRoute: true,
    maxAge: 60 * 60 * 24, // 1 day
  })

  await scope.register(FastifyFormBody)

  await scope.register(FastifySensible)
  scope.decorate('schema', jsontypedef.schema)
  scope.decorate('bcrypt', {
    hash: async pwd => bcrypt.hash(pwd, 10),
    compare: bcrypt.compare,
  })

  scope.decorate('lodash', lodash)

  // Convenience flags
  scope.decorate('production', env.CLICKMAX_ENV === 'production')
  scope.decorate('staging', env.CLICKMAX_ENV === 'staging')

  await scope.register(Redis, {
    url: env.CLICKMAX_REDIS_URL,
  })

  await scope.register(Redis, env.from.CLICKMAX_WORKERS_REDIS)

  class RStore extends RedisStore {
    async set(sid, session, cb) {
      if (session.user) {
        return super.set(sid, session, cb)
      }

      cb()
    }
  }

  await scope.register(FastifyCookie)
  await scope.register(FastifySession, {
    store: new RStore({
      client: scope.redis,
      prefix: '{clickmax}:session:',
    }),
    cookieName: env.CLICKMAX_API_COOKIE_NAME,
    secret: env.CLICKMAX_API_COOKIE_SECRET,
    cookie: {
      secure: true,
      sameSite: env.CLICKMAX_ENV === 'staging' ? 'none' : 'lax',
      domain: env.CLICKMAX_APP_COOKIE_DOMAIN,
    },
  })

  await scope.register(Caching, { ttl: 60 })
  await scope.register(Database, {
    connection: {
      host: env.CLICKMAX_DB_HOST,
      user: env.CLICKMAX_DB_USER,
      password: env.CLICKMAX_DB_PASSWORD,
      port: env.CLICKMAX_DB_PORT,
      database: env.CLICKMAX_DB_DATABASE,
      schema: 'api',
    },
    root: dirname(fileURLToPath(import.meta.url)),
  })

  // Api DB plugin
  await scope.register(apiKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // Payments DB plugin
  await scope.register(paymentsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // events DB plugin
  await scope.register(eventsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // crm DB plugin
  await scope.register(crmKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // affiliates DB plugin
  await scope.register(funnelsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // Products DB plugin
  await scope.register(productsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  // test
  const client = createClient({
    clickhouse_settings: {
      async_insert: 1,
      wait_for_async_insert: 1,
    },
    url: env.CLICKMAX_CLICKHOUSE_URL,
    username: env.CLICKMAX_CLICKHOUSE_USER,
    password: env.CLICKMAX_CLICKHOUSE_PASSWORD,
    database: env.CLICKMAX_ENV === 'staging' ? 'stage' : undefined, // prod uses default database
  })

  scope.decorate('clickhouse', client)

  await scope.register(Errors)
  await scope.register(Authorize)
  await scope.register(BusinessRules)
  await scope.register(Admin)
  await scope.register(Utils)
  await scope.register(UpdateLastSeen)
  await scope.register(Storage, {
    accessKeyId: env.CLICKMAX_LIB_S3_KEY,
    secretAccessKey: env.CLICKMAX_LIB_S3_SECRET,
    region: env.CLICKMAX_LIB_S3_REGION,
    endpoint: env.CLICKMAX_LIB_S3_ENDPOINT,
    injections: {
      avatars: {
        bucket: env.CLICKMAX_LIB_S3_AVATARS,
        url: env.CLICKMAX_LIB_S3_URL_AVATARS,
      },
      projects: {
        bucket: env.CLICKMAX_LIB_S3_PROJECTS,
        url: env.CLICKMAX_LIB_S3_URL_PROJECTS,
        distributionId: env.CLICKMAX_LIB_S3_PROJECTS_DISTRIBUTION_ID,
      },
      membersArea: {
        bucket: env.CLICKMAX_LIB_S3_MEMBERS_AREA,
        url: env.CLICKMAX_LIB_S3_URL_MEMBERS_AREA,
      },
    },
  })
  await scope.register(DynamoDB, {
    accessKeyId: env.CLICKMAX_API_DYNAMODB_KEY,
    secretAccessKey: env.CLICKMAX_API_DYNAMODB_SECRET,
    region: env.CLICKMAX_API_DYNAMODB_REGION,
    endpoint: env.CLICKMAX_API_DYNAMODB_ENDPOINT,
    injections: {
      prints: env.CLICKMAX_API_DYNAMODB_TABLE_PRINTS,
    },
  })
  await scope.register(Entri, {
    id: env.CLICKMAX_LIB_ENTRI_APPLICATION_ID,
    secret: env.CLICKMAX_LIB_ENTRI_SECRET,
    apiUrl: env.CLICKMAX_LIB_ENTRI_URL,
    SslCname: env.CLICKMAX_LIB_ENTRI_SSL_CNAME,
    applicationUrl: env.CLICKMAX_LIB_ENTRI_APPLICATION_URL,
  })
  await scope.register(Queues, {
    bullBoard: true,
    prefix: 'clickmax',
    queues: queueSpecs,
  })

  await scope.register(
    eventsPluginFactory({
      listen: true,
      factory: scope => createDispatcher(scope.eventsDb, scope.utils.createUser, scope.log),
    }),
  )

  await scope.register(PageServerCache)

  /**
   *
   * @param {import('fastify').FastifyRequest} req
   * @param {import('fastify').FastifyReply} reply
   * @returns
   */
  scope.get('/health', (req, reply) => {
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

  scope.register(keycloak, {
    clientId: env.CLICKMAX_KEYCLOAK_CLIENT_ID,
    clientSecret: env.CLICKMAX_KEYCLOAK_CLIENT_SECRET,
    keycloakBaseUrl: env.CLICKMAX_KEYCLOAK_BASE_URL,
    realm: env.CLICKMAX_KEYCLOAK_REALM,

  })

  // Service plugins
  await Promise.all([
    scope.register(AdminService, { prefix: '/admin' }),
    scope.register(AnalyticsService, { prefix: '/api' }),
    scope.register(AuthService, { prefix: '/api' }),
    scope.register(CloakerService, { prefix: '/api' }),
    scope.register(CourseService, { prefix: '/api' }),
    scope.register(DomainService, { prefix: '/api' }),
    scope.register(ExternalsService, { prefix: '/api' }),
    scope.register(FiltersService, { prefix: '/api' }),
    scope.register(FirstAccessService, { prefix: '/api' }),
    scope.register(FunnelService, { prefix: '/api' }),
    scope.register(LeadsService, { prefix: '/api' }),
    scope.register(ScriptService, { prefix: '/api' }),
    scope.register(NewsletterService, { prefix: '/api' }),
    scope.register(PageEditorService, { prefix: '/api' }),
    scope.register(PageService, { prefix: '/api' }),
    scope.register(PagePackService, { prefix: '/api' }),
    scope.register(ProjectService, { prefix: '/api' }),
    scope.register(UserService, { prefix: '/api' }),
    scope.register(ValidationService, { prefix: '/api' }),
    scope.register(WebhookService, { prefix: '/api' }),
    scope.register(PackService, { prefix: '/api' }),
    scope.register(MembersAreaService, { prefix: '/api' }),
  ])
})
