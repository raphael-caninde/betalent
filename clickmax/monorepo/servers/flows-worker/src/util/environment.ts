import { ClickmaxEnvSchema, fromSchema } from '@clickmax/envs'
import { ConfigurationSchema } from '@clickmax/flows-engine/dist/util/configuration.js'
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
      CLICKMAX_ENV: ClickmaxEnvSchema,
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,
      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_FLOWS_WORKER_HEARTBEAT_URL: HttpSchema,
      CLICKMAX_FLOWS_WORKER_HEARTBEAT_INTERVAL: Type.Number({
        default: 60_000, // 60s
      }),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    ConfigurationSchema,
  ]),
)
