import type { Static, TSchema } from '@fastify/type-provider-typebox'
import type { InternalPaginateSchema, Paginate } from '@shared/database/plugin.js'
import type {
  ContextConfigDefault,
  FastifyBaseLogger,
  FastifyInstance,
  FastifyPluginCallback,
  FastifyPluginOptions,
  FastifyTypeProvider,
  RawReplyDefaultExpression,
  RawRequestDefaultExpression,
  RawServerBase,
  RawServerDefault,
  RequestGenericInterface,
  RouteGenericInterface,
} from 'fastify'
import fp, { type PluginMetadata } from 'fastify-plugin'
import type {
  Authentication,
  ISession,
  SessionHandler,
  SessionUser,
  WebsocketHandler,
} from './session.js'

export abstract class FastifyPlugin<
  T extends FastifyInstance,
  U extends FastifyPluginOptions = Record<never, never>,
> {
  dependencies: PluginMetadata['dependencies'] = undefined
  decorators: PluginMetadata['decorators'] = undefined
  encapsulate: PluginMetadata['encapsulate'] = true

  register() {
    return fp<U>(
      async (scope, options) => {
        try {
          await this.plugin(scope as T, options)
        } catch (error) {
          scope.log.error(error, `Error registering "${this.constructor.name}" plugin`)
          throw error
        }
        scope.log.info(`[${this.constructor.name}] plugin registered`)
      },
      {
        name: this.constructor.name,
        fastify: '5.x',
        dependencies: this.dependencies,
        decorators: this.decorators,
        encapsulate: this.encapsulate,
      },
    )
  }

  protected abstract plugin(scope: T, options?: U): Promise<void>
}

export function createPlugin<T extends FastifyInstance, U extends FastifyPluginOptions>(
  Plugin: new () => FastifyPlugin<T, U>,
): FastifyPluginCallback<U> {
  return new Plugin().register()
}

declare module 'fastify' {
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
        (Opts['authentication'] extends Authentication<true>
          ? { session: ISession & { user: SessionUser } }
          : unknown) &
          (Opts['paginate'] extends Paginate<true>
            ? { paginate: Static<typeof InternalPaginateSchema> }
            : unknown),
        Opts['paginate'] extends Paginate<true>
          ? {
              paginate: (
                data: SchemaCompiler['response'][keyof SchemaCompiler['response']] extends TSchema
                  ? Static<SchemaCompiler['response'][keyof SchemaCompiler['response']]>
                  : SchemaCompiler['response'][keyof SchemaCompiler['response']],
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
