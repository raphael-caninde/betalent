import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { fromSchema } from '@clickmax/envs'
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
      CLICKMAX_AFFILIATES_HOST: Type.String(),
      CLICKMAX_AFFILIATES_PORT: Type.Integer(),
      CLICKMAX_ASSOCIADOS_UX_HASH: Type.String(),
      CLICKMAX_EDITOR_API_BASE_URL: HttpSchema,
      CLICKMAX_FLOWS_BASE_URL: HttpSchema,
      CLICKMAX_HELP_CENTER_URL: Type.String({ default: 'https://clickmax.elevio.help' }),
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,
      CLICKMAX_OUTSIDER_INPUT_TOKEN: Type.String(),
      CLICKMAX_OWNER_ID: Type.String(),
      CLICKMAX_PLATFORM_API_BASE_URL: HttpSchema,
      CLICKMAX_PLATFORM_BASE_URL: HttpSchema,
      CLICKMAX_PRODUCTS_BASE_URL: HttpSchema,
      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_TERMS_AND_POLICIES: Type.String({ default: 'https://clickmax.io/termos-de-uso' }),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),
      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      OUTSIDER_OFFER_ID: Type.String(),
      VITE_PLATFORM_BASE_URL: HttpSchema,
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    StoragePluginOptionsSchema,
    AuthorizePluginOptionsSchema,
  ]),
)
