import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { type Static, type TSchema, Type } from '@sinclair/typebox'
import type { FastifyInstance, RawServerBase, RawServerDefault, RouteOptions } from 'fastify'
import { type Kysely, sql } from 'kysely'
import { db } from './kysely.js'
import type { DB } from './types.js'

export type KyselyDb = Kysely<DB>

declare module 'fastify' {
  interface FastifyInstance {
    db: KyselyDb
  }

  interface RouteShorthandOptions<RawServer extends RawServerBase = RawServerDefault> {
    paginate?: Paginate<boolean>
  }
}

export type Paginate<T extends boolean> =
  | T
  | { page: number; perPage?: number }
  | { page?: number; perPage: number }
  | { page: number; perPage: number }

export type ExternalPaginateSchema = Static<typeof ExternalPaginateSchema>
const ExternalPaginateSchema = Type.Object({
  page: Type.Optional(Type.Number({ minimum: 1 })),
  perPage: Type.Optional(Type.Number({ minimum: 1 })),
})

export type InternalPaginateSchema = Static<typeof InternalPaginateSchema>
export const InternalPaginateSchema = Type.Object({
  limit: Type.Number(),
  offset: Type.Number(),
})

export function PaginateOutputSchema<T extends TSchema>(schema: T) {
  return Type.Object({
    data: Type.Array(schema),
    pagination: Type.Object({
      total: Type.Number(),
      totalPages: Type.Number(),
      currentPage: Type.Number(),
      perPage: Type.Number(),
    }),
  })
}

export function paginate<T extends TSchema>(
  data: Array<T>,
  total: number,
  input: { offset: number; limit: number },
) {
  return {
    data,
    pagination: {
      total: +total,
      totalPages: data.length ? Math.ceil(total / input.limit) : 0,
      currentPage: Math.floor(input.offset / input.limit) + 1,
      perPage: input.limit,
    },
  } satisfies Static<ReturnType<typeof PaginateOutputSchema<T>>>
}

// biome-ignore lint/complexity/noBannedTypes:
type DatabaseFastifyPluginOptions = {}

export class DatabaseFastifyPlugin extends FastifyPlugin<
  FastifyInstance,
  DatabaseFastifyPluginOptions
> {
  override encapsulate = false

  protected override async plugin(scope: FastifyInstance) {
    try {
      scope.decorate('db', db)

      scope.addHook('onRoute', onRoute)

      // Verifica a conexão
      await sql`SELECT 1`.execute(scope.db)
    } catch (error) {
      scope.log.error(error, 'Failed to connect to the database')

      throw error
    }
  }
}

const onRoute = async (routeOptions: RouteOptions) => {
  let withPagination = false
  const handler = routeOptions.handler

  if (routeOptions.paginate) {
    if (routeOptions.method === 'HEAD') {
      return
    }

    if (routeOptions.schema) {
      if (routeOptions.schema.querystring) {
        routeOptions.schema.querystring = Type.Composite([
          routeOptions.schema.querystring as TSchema,
          ExternalPaginateSchema,
        ])
      } else {
        routeOptions.schema.querystring = ExternalPaginateSchema
      }

      if (routeOptions.schema.response) {
        for (const [status, schema] of Object.entries(routeOptions.schema.response)) {
          if (status[0] === '2') {
            // biome-ignore lint/suspicious/noExplicitAny:
            ;(routeOptions.schema.response as any)[status] = PaginateOutputSchema(
              schema.items as TSchema,
            )
          }
        }
      }
    } else {
      routeOptions.schema = {
        querystring: ExternalPaginateSchema,
      }
    }

    withPagination = true

    if (typeof handler !== 'function') {
      throw new Error('Route handler must be a function when pagination is enabled')
    }
  }

  routeOptions.handler = function (request, reply) {
    if (withPagination) {
      const query = request.query as ExternalPaginateSchema
      let page = query.page || 1
      let perPage = query.perPage || 10

      if (typeof routeOptions.paginate === 'object') {
        if (routeOptions.paginate.page && !query.page) {
          page = routeOptions.paginate.page
        }

        if (routeOptions.paginate.perPage && !query.perPage) {
          perPage = routeOptions.paginate.perPage
        }
      }

      query.page = undefined
      query.perPage = undefined

      const limit = perPage
      const offset = (page - 1) * perPage
      // biome-ignore lint/suspicious/noExplicitAny:
      ;(request as any).paginate = { limit, offset }

      // biome-ignore lint/suspicious/noExplicitAny:
      ;(reply as any).paginate = <T extends TSchema>(data: Array<T>) =>
        reply.send(paginate(data, data[0]?.total || 0, { limit, offset }))
    }

    return handler.call(this, request, reply)
  }
}
