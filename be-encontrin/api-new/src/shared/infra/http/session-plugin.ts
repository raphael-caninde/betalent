import { randomBytes } from 'node:crypto'
import type { IncomingMessage, Server, ServerResponse } from 'node:http'
import type * as WebSocket from 'ws'

import { FZKitPlugin } from '@fzkit/base'
import type { Gender } from '@shared/database/types.js'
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
import { storage } from '../storage.js'

const ONE_WEEK = 60 * 60 * 24 * 7

export interface SessionUser {
  id: string
  firstName: string
  lastName: string
  email: string
  username: string
  birthDate: Date
  profilePicture: string
  gender: Gender
}

export interface SessionAdmin {
  id: string
  email: string
}

export interface ISession {
  setUser: (user: SessionUser) => void
  setAdmin: (admin: SessionAdmin) => void
  destroy: () => Promise<void>
  token: string
  user?: SessionUser
  admin?: SessionAdmin
  isAdmin?: boolean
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

export type Authentication<T extends boolean> = T | 'admin'

declare module 'fastify' {
  interface FastifyRequest {
    session: ISession
  }

  interface RouteShorthandOptions<RawServer extends RawServerBase = RawServerDefault> {
    authentication?: Authentication<boolean>
  }
}

class Session implements ISession {
  user?: SessionUser
  admin?: SessionAdmin
  isAdmin = false

  constructor(
    private fastify: FastifyRequest,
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
      username: user.username,
      birthDate: user.birthDate,
      profilePicture: storage.user.getSignedUrl(user.profilePicture),
      gender: user.gender,
    }
    this.isAdmin = false
  }

  setAdmin(admin: SessionAdmin) {
    /**
     * Não usar spread operator ou associar diretamente o user para evitar que propriedades extras
     * sejam adicionadas.
     */
    this.admin = {
      id: admin.id,
      email: admin.email,
    }
    this.isAdmin = true
  }

  async destroy() {
    this.user = undefined
    this.admin = undefined
    this.isAdmin = false
    const redisKey = getRedisKey(this.token)
    await this.fastify.server.redis.del(redisKey)
  }
}

function generateToken() {
  return randomBytes(64).toString('hex')
}

function getRedisKey(token: string) {
  return `{encontrin-session}:${token}`
}

export class SessionPlugin extends FZKitPlugin<FastifyInstance> {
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
  let authentication: Authentication<boolean> = false
  const handler = routeOptions.handler
  if (routeOptions.authentication) {
    if (routeOptions.method === 'HEAD') {
      return
    }
    if (routeOptions.schema) {
      if (routeOptions.schema.security) {
        routeOptions.schema.security = [...routeOptions.schema.security, { bearerAuth: [] }]
      } else {
        routeOptions.schema.security = [{ bearerAuth: [] }]
      }
    } else {
      routeOptions.schema = { security: [{ bearerAuth: [] }] }
    }

    if (routeOptions.authentication === 'admin') {
      authentication = 'admin'
    } else {
      authentication = true
    }
    if (typeof handler !== 'function') {
      throw new Error('invalid sessionHandler function')
    }
  }

  routeOptions.handler = function (request, reply) {
    if (authentication === 'admin' && !request.session?.admin) {
      throw this.httpErrors.unauthorized()
    }
    if (authentication && authentication !== 'admin' && !request.session?.user) {
      throw this.httpErrors.unauthorized()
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
  let session = new Session(req, token)
  if (token) {
    const redisKey = getRedisKey(token)
    const cachedSession = await req.server.redis.get(redisKey)
    if (cachedSession) {
      const jsonCachedSession = JSON.parse(cachedSession) as ISession
      if (jsonCachedSession) {
        if (jsonCachedSession.isAdmin) {
          session.setAdmin(jsonCachedSession.admin!)
        } else {
          session.setUser(jsonCachedSession.user!)
        }
      } else {
        session = new Session(req)
      }
    } else {
      session = new Session(req)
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

  if (!req.session.user && !req.session.isAdmin) {
    return
  }

  if (!req.session.admin && req.session.isAdmin) {
    return
  }

  /**
   * Inicialmente vai ficar atualizando o ttl do token a cada requisição.
   * Caso vire um problema, ajustar para atualizar apenas quando o token estiver perto de expirar
   * ou usar refresh token.
   */
  const { isAdmin, admin, user, token } = req.session
  req.server.redis.set(
    getRedisKey(req.session.token),
    JSON.stringify({ isAdmin, admin, user, token }),
    'EX',
    ONE_WEEK,
  )
}
