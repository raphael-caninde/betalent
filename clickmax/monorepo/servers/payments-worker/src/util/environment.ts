import { ClickmaxEnvSchema, fromSchema } from '@clickmax/envs'
import {
  ClickmaxKyselyDbOptions,
  ClickmaxLogLevelSchema,
  HttpSchema,
} from '@clickmax/models/base/schema'
import { ConfigurationSchema } from '@clickmax/payments-core/dist/util/configuration.js'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { StoragePluginOptionsSchema } from '@clickmax/storage/dist/options.js'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_ENV: ClickmaxEnvSchema,

      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,

      CLICKMAX_REDIS_URL: Type.String(),

      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),
      CLICKMAX_SELLER_NAME: Type.String({ default: 'Clickmax' }),
      CLICKMAX_SUPPORT_EMAIL: Type.String({ default: 'suporte@clickmax.io' }),

      CLICKMAX_PAYMENTS_WORKER_HEARTBEAT_URL: HttpSchema,
      CLICKMAX_PAYMENTS_WORKER_HEARTBEAT_INTERVAL: Type.Number(),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    StoragePluginOptionsSchema,
    ConfigurationSchema,
  ]),
)
