import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { fromSchema } from '@clickmax/envs'
import {
  ClickmaxKyselyDbOptions,
  ClickmaxLogLevelSchema,
  HttpSchema,
  Uuid,
} from '@clickmax/models/base/schema'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,

      CLICKMAX_PLATFORM_BASE_URL: HttpSchema,
      CLICKMAX_FLOWS_API_BASE_URL: HttpSchema,
      CLICKMAX_PLATFORM_API_BASE_URL: HttpSchema,

      CLICKMAX_FUNNELS_API_HOST: Type.String(),
      CLICKMAX_FUNNELS_API_PORT: Type.Number(),

      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),

      CLICKMAX_CHECKOUT_DEFAULT: Uuid,
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    AuthorizePluginOptionsSchema,
  ]),
)
