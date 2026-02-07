import { ClickmaxEnvSchema } from '@clickmax/envs'
import { HttpSchema } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'

export type ClickHouseKyselyPluginOptionsSchema = Static<typeof ClickHouseKyselyPluginOptionsSchema>
export const ClickHouseKyselyPluginOptionsSchema = Type.Object({
  CLICKMAX_ENV: ClickmaxEnvSchema,
  CLICKMAX_CLICKHOUSE_URL: HttpSchema,
  CLICKMAX_CLICKHOUSE_USER: Type.String(),
  CLICKMAX_CLICKHOUSE_PASSWORD: Type.String(),
})
