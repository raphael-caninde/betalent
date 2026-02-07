import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { ClickmaxEnvSchema, fromSchema } from '@clickmax/envs'
import {
  ClickmaxKyselyDbOptions,
  ClickmaxLogLevelSchema,
  HttpSchema,
} from '@clickmax/models/base/schema'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { StoragePluginOptionsSchema } from '@clickmax/storage/dist/options.js'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_ENV: ClickmaxEnvSchema,
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,

      CLICKMAX_EDITOR_API_HOST: Type.String(),
      CLICKMAX_EDITOR_API_PORT: Type.Integer(),

      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),

      CLICKMAX_PLATFORM_API_BASE_URL: HttpSchema,
      CLICKMAX_PAYMENTS_API_BASE_URL: HttpSchema,
      CLICKMAX_PAYMENTS_BASE_URL: HttpSchema,
      VITE_PAYMENTS_BASE_URL: HttpSchema,

      CLICKMAX_UNSPLASH_ACCESS_KEY: Type.String(),

      CLICKMAX_OPENAI_API_KEY: Type.String(),
      CLICKMAX_OPENAI_ORGANIZATION_ID: Type.String(),

      CLICKMAX_APP_COOKIE_DOMAIN: Type.String(),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    StoragePluginOptionsSchema,
    AuthorizePluginOptionsSchema,
  ]),
)
