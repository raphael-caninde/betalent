import type {
  FastifyError,
  FastifyInstance,
  FastifyPluginCallback,
  FastifyReply,
  FastifyRequest,
} from 'fastify'
import fp from 'fastify-plugin'
import {
  AliasNode,
  NoResultError,
  type OperationNode,
  type QueryNode,
  SchemableIdentifierNode,
  TableNode,
} from 'kysely'
import type { KyselyDb, KyselyDbOptions } from './kysely.js'

const NO_RESULT_REGISTERED = Symbol.for('clickmax.kysely.no-result-registered')

export interface KyselyPluginFactoryOptions {
  /**
   * You need to manually declare the fastify instance type when using a custom prefix:
   *
   * @example
   * ```ts
   * declare module 'fastify' {
   *   interface FastifyInstance {
   *      myPrefix: Kysely<MyDbType>
   *   }
   * }
   * ```
   */
  prefix: string
}

declare module 'fastify' {
  interface FastifyInstance {
    /** @internal */
    [NO_RESULT_REGISTERED]: boolean
  }
}

/**
 * A Fastify plugin factory that adds a Kysely instance to the Fastify instance.
 */
export function kyselyPluginFactory(
  factoryOpts: KyselyPluginFactoryOptions,
  kyselyClass: typeof KyselyDb<any>,
): FastifyPluginCallback<Omit<KyselyDbOptions, 'log'>> {
  return fp<Omit<KyselyDbOptions, 'log'>>(
    async (scope, options) => {
      const kysely = new kyselyClass({ log: scope.log, ...options })

      scope.decorate(factoryOpts.prefix, kysely)

      scope.addHook('onClose', async () => {
        await kysely[Symbol.asyncDispose]()
      })

      applyNoResultKyselyErrorHandler(scope)
    },
    {
      name: `${factoryOpts.prefix}KyselyPlugin`,
      fastify: '5.x',
      dependencies: ['@fastify/sensible'],
    },
  )
}

export function applyNoResultKyselyErrorHandler(scope: FastifyInstance) {
  // Automaticamente registra o plugin de tratamento de erro do kysely
  // caso não tenha sido registrado anteriormente
  if (!scope.hasDecorator(NO_RESULT_REGISTERED)) {
    scope.setErrorHandler(kyselyErrorHandler)
    scope.decorate(NO_RESULT_REGISTERED, true)
  }
}

/**
 * Um error handler do fastify que transforma um {@link NoResultError} em uma resposta 404 com o nome da entidade.
 */
export function kyselyErrorHandler(error: FastifyError, _: FastifyRequest, reply: FastifyReply) {
  if (!(error instanceof NoResultError)) {
    // propagates to the next error handler
    return reply.send(error)
  }

  let entity = 'Entity'
  let node: OperationNode | QueryNode | undefined = error.node

  while (node) {
    // enquanto o node existe, recursivamente procura um SchemableIdentifierNode
    if ('table' in node) {
      node = node.table
    } else if ('from' in node) {
      node = node.from?.froms[0]
    } else if ('into' in node) {
      node = node.into
    } else if (AliasNode.is(node)) {
      node = node.node
    } else if (TableNode.is(node)) {
      node = node.table

      // Achamos, pega o nome da tabela
    } else if (SchemableIdentifierNode.is(node)) {
      entity = node.identifier?.name
      break

      // Se não bater em nenhum caso, para o loop
    } else {
      break
    }
  }

  // @ts-expect-error - fastify-sensible não vai estar carregado em todos os ambientes
  return reply.notFound(`Could not find ${entity} with the given criteria`)
}
