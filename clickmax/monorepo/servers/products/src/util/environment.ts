import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { fromSchema } from '@clickmax/envs'
import {
  ClickmaxKyselyDbOptions,
  ClickmaxLogLevelSchema,
  EmailSchema,
  HttpSchema,
} from '@clickmax/models/base/schema'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { StoragePluginOptionsSchema } from '@clickmax/storage/dist/options.js'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,

      CLICKMAX_PRODUCTS_HOST: Type.String(),
      CLICKMAX_PRODUCTS_PORT: Type.Integer(),

      CLICKMAX_PAYMENTS_API_BASE_URL: HttpSchema,
      CLICKMAX_PAYMENTS_BASE_URL: HttpSchema,
      VITE_PAYMENTS_BASE_URL: HttpSchema,

      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),

      CLICKMAX_PRODUCTS_EVENTS_SLUG: Type.String({ default: 'products' }),

      CLICKMAX_OWNER_ID: Type.String(),
      CLICKMAX_PRODUCTS_PROJECT: Type.String(),

      CLICKMAX_USER_BASE_URL: Type.String(),
      CLICKMAX_HERMES_API_BASE_URL: HttpSchema,
      CLICKMAX_MAIL_FROM_CONTATO: EmailSchema,
      CLICKMAX_HELP_CENTER_URL: Type.String({ default: 'https://clickmax.elevio.help' }),
      CLICKMAX_TERMS_AND_POLICIES: Type.String({ default: 'https://clickmax.io/termos-de-uso' }),
    }),
    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    StoragePluginOptionsSchema,
    AuthorizePluginOptionsSchema,
  ]),
)
