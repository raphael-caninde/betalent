import type { Static, TSchema } from '@fastify/type-provider-typebox'
import type { InternalPaginateSchema, Paginate } from '@shared/database/database-plugin.js'
import type {
  ContextConfigDefault,
  FastifyBaseLogger,
  FastifyTypeProvider,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerBase,
  RawServerDefault,
  RequestGenericInterface,
  RouteGenericInterface,
} from 'fastify'
import type { storage } from '../storage.js'
import type {
  Authentication,
  ISession,
  SessionAdmin,
  SessionHandler,
  SessionUser,
  WebsocketHandler,
} from './session-plugin.js'

declare module 'fastify' {
  interface FastifyInstance {
    storage: typeof storage
  }

  interface FastifyTypeProviderDefault {
    validator: this['schema'] extends TSchema ? Static<this['schema']> : unknown
    serializer: this['schema'] extends TSchema ? Static<this['schema']> : unknown
  }

  interface RouteShorthandMethod<
    RawServer extends RawServerBase = RawServerDefault,
    RawRequest extends
      RawRequestDefaultExpression<RawServer> = RawRequestDefaultExpression<RawServer>,
    RawReply extends RawReplyDefaultExpression<RawServer> = RawReplyDefaultExpression<RawServer>,
    TypeProvider extends FastifyTypeProvider = FastifyTypeProviderDefault,
    Logger extends FastifyBaseLogger = FastifyBaseLogger,
  > {
    <
      RouteGeneric extends RouteGenericInterface = RouteGenericInterface,
      ContextConfig = ContextConfigDefault,
      SchemaCompiler extends FastifySchema = FastifySchema,
      InnerLogger extends Logger = Logger,
      // biome-ignore lint/complexity/noBannedTypes:
      Opts extends RouteShorthandOptions = {},
    >(
      path: string,
      opts: RouteShorthandOptions<
        RawServer,
        RawRequest,
        RawReply,
        RouteGeneric,
        ContextConfig,
        SchemaCompiler,
        TypeProvider,
        InnerLogger
      > & {
        websocket?: false
      } & Opts,
      handler?: SessionHandler<
        (Opts['authentication'] extends true
          ? { session: ISession & { user: SessionUser } }
          : unknown) &
          (Opts['authentication'] extends 'admin'
            ? { session: ISession & { admin: SessionAdmin } }
            : unknown) &
          (Opts['paginate'] extends Paginate<true>
            ? { paginate: Static<typeof InternalPaginateSchema> }
            : unknown),
        Opts['paginate'] extends Paginate<true>
          ? {
              paginate: (
                data: SchemaCompiler['response'][keyof SchemaCompiler['response']] extends TSchema
                  ? Static<SchemaCompiler['response'][keyof SchemaCompiler['response']]> &
                      Array<{ total: number }>
                  : SchemaCompiler['response'][keyof SchemaCompiler['response']] &
                      Array<{ total: number }>,
              ) => FastifyReply
            }
          : unknown,
        RawServer,
        RawRequest,
        RawReply,
        RouteGeneric,
        ContextConfig,
        SchemaCompiler,
        TypeProvider,
        InnerLogger
      >,
    ): FastifyInstance<RawServer, RawRequest, RawReply, Logger, TypeProvider>
    <
      RequestGeneric extends RequestGenericInterface = RequestGenericInterface,
      ContextConfig = ContextConfigDefault,
      SchemaCompiler extends FastifySchema = FastifySchema,
      InnerLogger extends Logger = Logger,
      // biome-ignore lint/complexity/noBannedTypes:
      Opts extends RouteShorthandOptions = {},
    >(
      path: string,
      opts: RouteShorthandOptions<
        RawServer,
        RawRequest,
        RawReply,
        RequestGeneric,
        ContextConfig,
        SchemaCompiler,
        TypeProvider,
        InnerLogger
      > & {
        websocket: true
      } & Opts,
      handler?: WebsocketHandler<
        Opts['authentication'] extends Authentication<true>
          ? { session: ISession & { user: SessionUser } }
          : unknown,
        RawServer,
        RawRequest,
        RequestGeneric,
        ContextConfig,
        SchemaCompiler,
        TypeProvider,
        InnerLogger
      >,
    ): FastifyInstance<RawServer, RawRequest, RawReply, InnerLogger, TypeProvider>
  }
}
