import { applyNoResultKyselyErrorHandler } from '@clickmax/models/base'
import fp from 'fastify-plugin'
import type { Kysely } from 'kysely'
import { ClickmaxClickhouseDb } from './kysely.js'
import type { ClickHouseKyselyPluginOptionsSchema } from './options.js'
import type { CloakerAccessSchema, PageViewsSchema } from './schema.js'

declare module 'fastify' {
  interface FastifyInstance {
    clickhouse: ClickhouseKyselyDb
  }
}

export type ClickhouseKyselyDb = Kysely<ClickhouseDb>

export interface ClickhouseDb {
  PageViews: PageViewsSchema
  CloakerAccess: CloakerAccessSchema
}

export const clickHouseKyselyPlugin = fp<ClickHouseKyselyPluginOptionsSchema>(
  async (scope, options) => {
    let database: string | undefined

    switch (options.CLICKMAX_ENV) {
      case 'staging':
        database = 'stage'
        break
      case 'prerelease':
        database = 'prerelease'
        break

      // prod/dev uses default database
      case 'production':
      case 'development':
        database = undefined
        break
    }

    scope.decorate('clickhouse', new ClickmaxClickhouseDb(options, database, scope.log))

    applyNoResultKyselyErrorHandler(scope)
  },
  {
    name: 'clickmaxClickhouse',
    fastify: '5.x',
  },
)
