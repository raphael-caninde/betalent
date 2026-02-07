import { randomBytes } from 'node:crypto'
import type { IncomingMessage, Server, ServerResponse } from 'node:http'

import { type MongoAbility, createMongoAbility } from '@casl/ability'
import type * as WebSocket from 'ws'

import type { FastifyRedis } from '@fastify/redis'
import type {
  ContextConfigDefault,
  FastifyBaseLogger,
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
  FastifySchema,
  FastifyTypeProvider,
  FastifyTypeProviderDefault,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerBase,
  RawServerDefault,
  RequestGenericInterface,
  RouteGenericInterface,
  RouteOptions,
} from 'fastify'
import type {
  FastifyRequestType,
  ResolveFastifyReplyReturnType,
  ResolveFastifyRequestType,
} from 'fastify/types/type-provider.js'

import type { PermissionsAction, PermissionsSubject } from '@shared/database/types.js'
import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { Env } from '@shared/lib/environment.js'

const ONE_WEEK = 60 * 60 * 24 * 7

export interface SessionUser {
  id: string
  firstName: string
  lastName: string
  email: string
  origin: string | null
  phone: string | null
}

type SessionPermissions = Array<{
  action: PermissionsAction
  subject: PermissionsSubject
  // biome-ignore lint/suspicious/noExplicitAny: vai ser any mesmo, pois o valor é dinâmico
  conditions: any
  inverted: boolean
}>

type SessionOrganizations = Array<{
  id: string
  name: string
}>

type SessionGroups = Array<{
  id: string
  name: string
  createdAt: Date
}>

export interface ISession {
  setUser: (user: SessionUser) => void
  setPermissions: (permissions: SessionPermissions) => Promise<void>
  setOrganizations: (organizations: SessionOrganizations) => Promise<void>
  setGroups: (groups: SessionGroups) => Promise<void>
  token: string
  user?: SessionUser
  permissions?: SessionPermissions
  organizations?: SessionOrganizations
  groups?: SessionGroups
  createAbility: () => MongoAbility<[PermissionsAction, PermissionsSubject]>
}

export type SessionHandler<
  Request,
  Reply,
  RawServer extends RawServerBase = RawServerDefault,
  RawRequest extends
    RawRequestDefaultExpression<RawServer> = RawRequestDefaultExpression<RawServer>,
  RawReply extends RawReplyDefaultExpression<RawServer> = RawReplyDefaultExpression<RawServer>,
  RouteGeneric extends RouteGenericInterface = RouteGenericInterface,
  ContextConfig = ContextConfigDefault,
  SchemaCompiler extends FastifySchema = FastifySchema,
  TypeProvider extends FastifyTypeProvider = FastifyTypeProviderDefault,
  Logger extends FastifyBaseLogger = FastifyBaseLogger,
  RequestType extends FastifyRequestType = ResolveFastifyRequestType<
    TypeProvider,
    SchemaCompiler,
    RouteGeneric
  >,
> = (
  this: FastifyInstance<Server, IncomingMessage, ServerResponse>,
  request: FastifyRequest<
    RouteGeneric,
    RawServer,
    RawRequest,
    SchemaCompiler,
    TypeProvider,
    ContextConfig,
    Logger,
    RequestType
  > &
    Request,
  reply: FastifyReply<
    RouteGeneric,
    RawServer,
    RawRequest,
    RawReply,
    ContextConfig,
    SchemaCompiler,
    TypeProvider
  > &
    Reply,
) => ResolveFastifyReplyReturnType<TypeProvider, SchemaCompiler, RouteGeneric>

export type WebsocketHandler<
  Request,
  RawServer extends RawServerBase = RawServerDefault,
  RawRequest extends
    RawRequestDefaultExpression<RawServer> = RawRequestDefaultExpression<RawServer>,
  RequestGeneric extends RequestGenericInterface = RequestGenericInterface,
  ContextConfig = ContextConfigDefault,
  SchemaCompiler extends FastifySchema = FastifySchema,
  TypeProvider extends FastifyTypeProvider = FastifyTypeProviderDefault,
  Logger extends FastifyBaseLogger = FastifyBaseLogger,
  RequestType extends FastifyRequestType = ResolveFastifyRequestType<
    TypeProvider,
    SchemaCompiler,
    RequestGeneric
  >,
> = (
  this: FastifyInstance<Server, IncomingMessage, ServerResponse>,
  socket: WebSocket.WebSocket,
  request: FastifyRequest<
    RequestGeneric,
    RawServer,
    RawRequest,
    SchemaCompiler,
    TypeProvider,
    ContextConfig,
    Logger,
    RequestType
  > &
    Request,
  // biome-ignore lint/suspicious/noExplicitAny: <explanation>
  // biome-ignore lint/suspicious/noConfusingVoidType: <explanation>
) => void | Promise<any>

declare module 'fastify' {
  interface FastifyRequest {
    session: ISession
  }

  interface RouteShorthandOptions<RawServer extends RawServerBase = RawServerDefault> {
    authentication?: Authentication<boolean>
  }
}

type ThrowUnlessCan = Array<{ action: PermissionsAction; subject: PermissionsSubject }>

export type Authentication<T extends boolean> =
  | T
  | { throwUnlessCanAnd: ThrowUnlessCan; throwUnlessCanOr?: ThrowUnlessCan }
  | { throwUnlessCanAnd?: ThrowUnlessCan; throwUnlessCanOr: ThrowUnlessCan }
  | { throwUnlessCanAnd: ThrowUnlessCan; throwUnlessCanOr: ThrowUnlessCan }
  | 'internal'

class Session implements ISession {
  user?: SessionUser
  permissions?: SessionPermissions
  organizations?: SessionOrganizations
  groups?: SessionGroups

  constructor(
    private redis: FastifyRedis,
    public token = generateToken(),
  ) {}

  setUser(user: SessionUser) {
    /**
     * Não usar spread operator ou associar diretamente o user para evitar que propriedades extras
     * sejam adicionadas.
     */
    this.user = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      origin: user.origin,
      phone: user.phone,
    }
  }

  getRedisPermissionKey() {
    if (!this.user) {
      throw new Error('User must be set before getting permissions')
    }

    return getRedisKey(`permissions:${this.user.id}`)
  }

  getRedisOrganizationsKey() {
    if (!this.user) {
      throw new Error('User must be set before getting organizations')
    }

    return getRedisKey(`organizations:${this.user.id}`)
  }

  async getPermissionsFromRedis() {
    if (!this.user) {
      throw new Error('User must be set before getting permissions')
    }

    const permissions = await this.redis.get(this.getRedisPermissionKey())

    if (!permissions) {
      return []
    }

    this.permissions = JSON.parse(permissions)

    return this.permissions
  }

  async getOrganizationsFromRedis() {
    if (!this.user) {
      throw new Error('User must be set before getting organizations')
    }

    const organizations = await this.redis.get(this.getRedisOrganizationsKey())

    if (!organizations) {
      return []
    }

    this.organizations = JSON.parse(organizations)

    return this.organizations
  }

  async setPermissions(permissions: SessionPermissions) {
    if (!this.user) {
      throw new Error('User must be set before setting permissions')
    }

    this.permissions = permissions

    await this.redis.set(
      this.getRedisPermissionKey(),
      JSON.stringify(this.permissions),
      'EX',
      ONE_WEEK,
    )
  }

  async setOrganizations(organizations: SessionOrganizations) {
    if (!this.user) {
      throw new Error('User must be set before setting organizations')
    }

    this.organizations = organizations

    await this.redis.set(
      this.getRedisOrganizationsKey(),
      JSON.stringify(this.organizations),
      'EX',
      ONE_WEEK,
    )
  }

  createAbility() {
    if (!this.permissions) {
      throw new Error('Permissions must be set before creating ability')
    }

    return createMongoAbility<MongoAbility<[PermissionsAction, PermissionsSubject]>>(
      this.permissions,
    )
  }

  private getRedisGroupsKey() {
    if (!this.user) throw new Error('User must be set before getting groups')
    return getRedisKey(`groups:${this.user.id}`)
  }

  async getGroupsFromRedis() {
    if (!this.user) throw new Error('User must be set before getting groups')
    const raw = await this.redis.get(this.getRedisGroupsKey())
    if (!raw) return []
    this.groups = JSON.parse(raw)
    return this.groups
  }

  async setGroups(groups: ISession['groups']) {
    if (!this.user) throw new Error('User must be set before setting groups')
    this.groups = groups
    await this.redis.set(this.getRedisGroupsKey(), JSON.stringify(groups), 'EX', ONE_WEEK)
  }
}

function generateToken() {
  return randomBytes(64).toString('hex')
}

function getRedisKey(token: string) {
  return `{psyche-session}:${token}`
}

export class SessionFastifyPlugin extends FastifyPlugin<FastifyInstance> {
  override dependencies = ['@fastify/redis']
  override encapsulate = false

  protected override async plugin(scope: FastifyInstance) {
    // biome-ignore lint/suspicious/noExplicitAny: apenas para contornar verificações de inicialização do fastify, será sobrescrito no onRequest
    scope.decorateRequest('session', null as any)
    scope.addHook('onRequest', onRequest)
    scope.addHook('onSend', onSend)
    scope.addHook('onRoute', onRoute)
  }
}

const onRoute = async (routeOptions: RouteOptions) => {
  let authentication: boolean | 'internal' = false
  const handler = routeOptions.handler

  if (routeOptions.authentication) {
    if (routeOptions.method === 'HEAD') {
      return
    }

    if (routeOptions.authentication === 'internal') {
      authentication = 'internal'
    } else {
      if (routeOptions.schema) {
        if (routeOptions.schema.security) {
          routeOptions.schema.security = [...routeOptions.schema.security, { bearerAuth: [] }]
        } else {
          routeOptions.schema.security = [{ bearerAuth: [] }]
        }
      } else {
        routeOptions.schema = { security: [{ bearerAuth: [] }] }
      }
      authentication = true
    }

    if (typeof handler !== 'function') {
      throw new Error('invalid sessionHandler function')
    }
  }

  routeOptions.handler = function (request, reply) {
    if (authentication === 'internal') {
      if (request.headers[Env.INTERNAL_TOKEN_HEADER] !== Env.INTERNAL_TOKEN_SECRET) {
        throw this.httpErrors.unauthorized()
      }

      return handler.call(this, request, reply)
    }

    if (authentication && !request.session?.user) {
      throw this.httpErrors.unauthorized()
    }

    if (typeof routeOptions.authentication === 'object') {
      const ability = request.session.createAbility()

      if (routeOptions.authentication.throwUnlessCanAnd) {
        const shouldThrow = !routeOptions.authentication.throwUnlessCanAnd.every(
          ({ action, subject }) => ability.can(action, subject),
        )

        if (shouldThrow) {
          throw this.httpErrors.forbidden()
        }
      }

      if (routeOptions.authentication.throwUnlessCanOr) {
        const shouldThrow = !routeOptions.authentication.throwUnlessCanOr.some(
          ({ action, subject }) => ability.can(action, subject),
        )

        if (shouldThrow) {
          throw this.httpErrors.forbidden()
        }
      }
    }

    return handler.call(this, request, reply)
  }
}

/**
 * Função responsável por criar a session ou carregar a sessão do Redis se ela já existir.
 * Não deve ser aplicada qualquer validação se o user está autenticado ou não.
 */
const onRequest = async (req: FastifyRequest) => {
  const token = req.headers.authorization?.split('Bearer ')[1]

  let session = new Session(req.server.redis, token)

  if (token) {
    const redisKey = getRedisKey(token)
    const user = await req.server.redis.get(redisKey)

    if (user) {
      session.setUser(JSON.parse(user))

      await Promise.all([
        session.getPermissionsFromRedis(),
        session.getOrganizationsFromRedis(),
        session.getGroupsFromRedis(),
      ])
    } else {
      session = new Session(req.server.redis)
    }
  }

  req.session = session
}

/**
 * Função responsável por salvar a sessão no Redis se ela existir.
 */
const onSend = async (req: FastifyRequest) => {
  if (!req.session) {
    return
  }

  if (!req.session.user) {
    return
  }

  /**
   * Inicialmente vai ficar atualizando o ttl do token a cada requisição.
   * Caso vire um problema, ajustar para atualizar apenas quando o token estiver perto de expirar
   * ou usar refresh token.
   */
  req.server.redis.set(
    getRedisKey(req.session.token),
    JSON.stringify(req.session.user),
    'EX',
    ONE_WEEK,
  )
}
