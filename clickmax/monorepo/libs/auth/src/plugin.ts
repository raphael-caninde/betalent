// Import loads to make all extensions into fastify available
import '@fastify/redis'
import '@fastify/session'
import 'fastify'

import { type FastifyTypeRequest, tp } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import { Sentry } from '@clickmax/sentry'
import { httpErrors } from '@fastify/sensible'
import fastifySession from '@fastify/session'
import type {
  ContextConfigDefault,
  FastifyBaseLogger,
  FastifyTypeProvider,
  onRequestAsyncHookHandler,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerBase,
  RouteGenericInterface,
} from 'fastify'
import { ClickmaxSessionPrefix, TestUserHeader } from './constants.js'
import type { AuthorizePluginOptionsSchema, MobileInfoSchema } from './options.js'
import { RStore } from './rstore.js'
import type { SessionUser } from './types.js'

declare module 'fastify' {
  interface FastifyInstance<
    RawServer extends RawServerBase,
    RawRequest extends RawRequestDefaultExpression<RawServer>,
    RawReply extends RawReplyDefaultExpression<RawServer>,
    Logger extends FastifyBaseLogger,
    TypeProvider extends FastifyTypeProvider,
  > {
    /**
     * Um `onRequest` handler que verifica se o usuário está autenticado.
     */
    authorize: onRequestAsyncHookHandler<
      RawServer,
      RawRequest,
      RawReply,
      RouteGenericInterface,
      ContextConfigDefault,
      FastifySchema,
      TypeProvider,
      Logger
    >

    /**
     * Função que valida se a request está vindo de um user com `admin: true`.
     */
    authorizeAdmin: onRequestAsyncHookHandler<
      RawServer,
      RawRequest,
      RawReply,
      RouteGenericInterface,
      ContextConfigDefault,
      FastifySchema,
      TypeProvider,
      Logger
    >

    /**
     * Função que valida se a request está vindo de um dispositivo móvel.
     */
    authorizeMobile: onRequestAsyncHookHandler<
      RawServer,
      RawRequest,
      RawReply,
      RouteGenericInterface,
      ContextConfigDefault,
      FastifySchema,
      TypeProvider,
      Logger
    >

    /**
     * Checks if the request has the internal header.
     *
     * @param req The Fastify request object
     * @returns True if the internal header is present, otherwise false
     */
    hasInternalHeader: (this: void, req: FastifyTypeRequest) => boolean
  }

  interface Session {
    /**
     * Might be undefined if route does not uses `authorize` plugin
     */
    user: SessionUser

    /**
     * If the request is from a mobile device, this object will be set.
     */
    mobile?: MobileInfoSchema
  }
}

export const authorizePlugin = tp<AuthorizePluginOptionsSchema>(
  async (scope, options) => {
    scope.decorate('hasInternalHeader', hasInternalHeader)

    await scope.register(fastifySession, {
      store: new RStore({
        client: scope.redis,
        prefix: ClickmaxSessionPrefix,
      }),
      cookie: {
        domain: options.CLICKMAX_APP_COOKIE_DOMAIN,
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 7, // 7 days
        sameSite: options.CLICKMAX_ENV === 'staging' ? 'none' : 'lax',
        secure: options.CLICKMAX_ENV !== 'development',
      },
      cookieName: options.CLICKMAX_API_COOKIE_NAME,
      secret: options.CLICKMAX_API_COOKIE_SECRET,
    })

    // allows usage of 'x-clickmax-token' header for internal requests
    if (options.CLICKMAX_ENV === 'test') {
      scope.decorate('authorize', authorizeTest)
      scope.decorate('authorizeAdmin', authorizeTest)
      scope.decorate('authorizeMobile', authorizeTest)

      async function authorizeTest(this: void, req: FastifyTypeRequest) {
        if (req.session.user) {
          return
        }

        const uuid = req.headers[TestUserHeader]?.toString()

        // mockSchema may not return a uuid v4, so we cannot check for the uuid
        // regex inside test environments
        if (uuid) {
          req.session.user = { id: uuid }
          return
        }

        await req.session.destroy()
        throw httpErrors.unauthorized()
      }
    } else if (Sentry.isEnabled()) {
      scope.decorate('authorize', authorizeOtel)
      scope.decorate('authorizeAdmin', authorizeAdminOtel)
      scope.decorate('authorizeMobile', authorizeMobileOtel)

      async function authorizeOtel(this: void, req: FastifyTypeRequest) {
        await authorize(req)
        setOtelAttributes(req)
      }

      async function authorizeAdminOtel(this: void, req: FastifyTypeRequest) {
        await authorizeAdmin(req)
        setOtelAttributes(req)
      }

      async function authorizeMobileOtel(this: void, req: FastifyTypeRequest) {
        await authorizeMobile(req)
        setOtelAttributes(req)
      }
    } else {
      scope.decorate('authorize', authorize)
      scope.decorate('authorizeAdmin', authorizeAdmin)
      scope.decorate('authorizeMobile', authorizeMobile)
    }

    async function authorize(this: void, req: FastifyTypeRequest) {
      // Authorized
      if (req.session.user) {
        return
      }

      // Attempts to use internal header
      if (hasInternalHeader(req)) {
        const oid = req.headers[options.CLICKMAX_INTERNAL_HEADER_OID]?.toString()

        if (oid && CMConstants.Regex.uuid.test(oid)) {
          req.session.user = { id: oid, internal: true }
          return
        }
      }

      // Attempts to use Bearer token from header
      if (req.headers.authorization?.startsWith('Bearer ')) {
        try {
          const token = req.headers.authorization.slice('Bearer '.length).trim()

          if (token) {
            const data = await scope.redis.get(ClickmaxSessionPrefix + token)

            if (data) {
              const json = JSON.parse(data) as { user: SessionUser }

              if (json?.user && typeof json.user === 'object' && json.user !== null) {
                req.session.user = json.user
                return
              }
            }
          }
        } catch (error) {
          req.log.error(error)
        }
      }

      // Could not authorize, destroy possible session
      void req.session.destroy().catch((err) => req.log.error(err))
      throw httpErrors.unauthorized()
    }

    async function authorizeMobile(this: void, req: FastifyTypeRequest) {
      if (!req.session.mobile) {
        // Intentionally keep the session so the user can still use the app
        // outside of mobile
        throw httpErrors.unauthorized()
      }
    }

    async function authorizeAdmin(this: void, req: FastifyTypeRequest) {
      if (!req.session.user?.admin) {
        // Intentionally keep the session so the user can still use the app
        // outside of admin
        throw httpErrors.unauthorized()
      }
    }

    function hasInternalHeader(this: void, req: FastifyTypeRequest) {
      return req.headers[options.CLICKMAX_INTERNAL_HEADER] === options.CLICKMAX_INTERNAL_SECRET
    }

    // frontend alternative in @clickmax/sentry-web
    function setOtelAttributes(this: void, req: FastifyTypeRequest) {
      Sentry.setUser({
        id: req.session.user.id,
        email: req.session.user.email,
        username: req.session.user.name || req.session.user.firstName,
        ip_address: req.ip,
        roles:
          req.session.user.admin && req.session.user.template
            ? ['admin', 'template']
            : req.session.user.admin
              ? ['admin']
              : req.session.user.template
                ? ['template']
                : undefined,
      })
    }
  },
  {
    fastify: '5.x',
    name: '@clickmax/auth',
    dependencies: ['@fastify/redis', '@fastify/sensible'],
    decorators: {
      fastify: ['redis'],
    },
  },
)
