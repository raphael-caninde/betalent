import { ClickHouseLogLevel, LogWriter } from '@clickhouse/client-common'
import { CustomCamelCasePlugin } from '@clickmax/models/base'
import { ClickhouseDialect } from '@founderpath/kysely-clickhouse'
import type { FastifyBaseLogger } from 'fastify'
import { Kysely } from 'kysely'
import type { ClickHouseKyselyPluginOptionsSchema } from './options.js'
import type { ClickhouseDb } from './plugin.js'

export class ClickmaxClickhouseDb extends Kysely<ClickhouseDb> {
  constructor(
    options: ClickHouseKyselyPluginOptionsSchema,
    database?: string,
    logger?: FastifyBaseLogger,
  ) {
    super({
      plugins: [new CustomCamelCasePlugin()],

      //@ts-expect-error - cjs/esm dialect conflict
      dialect: new ClickhouseDialect({
        options: {
          clickhouse_settings: {
            async_insert: 1,
            wait_for_async_insert: 1,
          },
          log: {
            level: ClickHouseLogLevel.WARN,
            LoggerClass: logger
              ? class extends LogWriter {
                  constructor() {
                    super(logger!, 'LogWriter')
                  }
                }
              : undefined,
          },
          url: options.CLICKMAX_CLICKHOUSE_URL,
          username: options.CLICKMAX_CLICKHOUSE_USER,
          password: options.CLICKMAX_CLICKHOUSE_PASSWORD,
          database,
        },
      }),
    })
  }
}
