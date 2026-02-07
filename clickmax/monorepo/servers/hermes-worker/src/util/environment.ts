import { fromSchema } from '@clickmax/envs'
import { ConfigurationSchema } from '@clickmax/hermes-core/dist/util/configuration.js'
import {
  ClickmaxKyselyDbOptions,
  ClickmaxLogLevelSchema,
  HttpSchema,
} from '@clickmax/models/base/schema'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,

      CLICKMAX_REDIS_URL: Type.String(),

      CLICKMAX_HERMES_WORKER_HEARTBEAT_URL: HttpSchema,
      CLICKMAX_HERMES_WORKER_HEARTBEAT_INTERVAL: Type.Number({
        default: 60_000, // 60s
      }),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    ConfigurationSchema,
  ]),
)
