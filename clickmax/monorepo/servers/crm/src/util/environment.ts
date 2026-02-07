import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { ClickHouseKyselyPluginOptionsSchema } from '@clickmax/clickhouse/dist/options.js'
import { fromSchema } from '@clickmax/envs'
import { ClickmaxKyselyDbOptions, ClickmaxLogLevelSchema } from '@clickmax/models/base/schema'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { StoragePluginOptionsSchema } from '@clickmax/storage/dist/options.js'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_CRM_EVENTS_SLUG: Type.String({ default: 'crm' }),
      CLICKMAX_CRM_EVENTS: Type.Boolean({ default: false }),
      CLICKMAX_CRM_HOST: Type.String(),
      CLICKMAX_CRM_PORT: Type.Integer(),
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,
      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),
      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      CLICKMAX_ZERO_BOUNCE_API_KEY: Type.String({ maxLength: 32, minLength: 32 }),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    StoragePluginOptionsSchema,
    ClickHouseKyselyPluginOptionsSchema,
    AuthorizePluginOptionsSchema,
  ]),
)
