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
import { DEFAULT_PLAN_CODES } from './plan-codes.js'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_ADMIN_API_HOST: Type.String(),
      CLICKMAX_ADMIN_API_PORT: Type.Integer(),
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,
      CLICKMAX_PAYMENTS_BASE_URL: HttpSchema,
      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),
      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      VITE_PAYMENTS_BASE_URL: HttpSchema,
      CLICKMAX_API_OWNER_ID: Uuid,

      CLICKMAX_EXTERNAL_PLAN_CODES: Type.Array(Type.String(), {
        separator: ',',
        default: DEFAULT_PLAN_CODES,
      }),

      CLICKMAX_HELP_CENTER_URL: Type.String({ default: 'https://clickmax.elevio.help' }),
      CLICKMAX_TERMS_AND_POLICIES: Type.String({ default: 'https://clickmax.io/termos-de-uso' }),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    AuthorizePluginOptionsSchema,
  ]),
)
