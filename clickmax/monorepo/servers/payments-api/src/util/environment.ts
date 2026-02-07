import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { ClickmaxEnvSchema, fromSchema } from '@clickmax/envs'
import {
  ClickmaxKyselyDbOptions,
  ClickmaxLogLevelSchema,
  HttpSchema,
  HttpsSchema,
} from '@clickmax/models/base/schema'
import { ConfigurationSchema } from '@clickmax/payments-core/dist/util/configuration.js'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { StoragePluginOptionsSchema } from '@clickmax/storage/dist/options.js'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_ENV: ClickmaxEnvSchema,

      CLICKMAX_OWNER_ID: Type.String(),

      CLICKMAX_PAYMENTS_API_HOST: Type.String(),
      CLICKMAX_PAYMENTS_API_PORT: Type.Integer(),

      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,

      CLICKMAX_REDIS_URL: Type.String(),

      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),

      CLICKMAX_TEST_IOPAY: Type.Optional(Type.Boolean()),
      CLICKMAX_TEST_REPORT: Type.Optional(Type.Boolean()),
      CLICKMAX_IOPAY_EMAIL: Type.String(),
      CLICKMAX_IOPAY_SECRET: Type.String(),
      CLICKMAX_IOPAY_SELLER_ID: Type.String(),

      CLICKMAX_PAYMENTS_EVENTS: Type.Boolean({ default: false }),
      CLICKMAX_PAYMENTS_EVENTS_SLUG: Type.String({ default: 'payments' }),

      CLICKMAX_PAYMENTS_COOKIE_NAME: Type.String(),
      CLICKMAX_PAYMENTS_COOKIE_EXPIRES_IN_MS: Type.Integer({
        default: 1000 * 60 * 60,
      }),

      MONEY_CLUB_OFFER_ID: Type.String(),

      MONEY_CLUB_BUMP_OFFER_ID: Type.String(),

      OUTSIDER_API_URL: Type.String(),
      OUTSIDER_OFFER_ID: Type.String(),
      OUTSIDER_TOKEN: Type.String(),

      CLICKMAX_RECAPTCHA_SECRET: Type.String(),
      CLICKMAX_RECAPTCHA_ENABLED: Type.Boolean(),
      CLICKMAX_RECAPTCHA_SCORE: Type.Number({ minimum: 0, maximum: 1 }),

      MEMBERKIT_BASE_URL: HttpsSchema,
      ASTRONMEMBERS_BASE_URL: HttpsSchema,

      CLICKMAX_ZERO_BOUNCE_API_KEY: Type.String(),

      CLICKMAX_CRM_BASE_URL: HttpSchema,

      CLICKMAX_STRIPE_API_SECRET_KEY: Type.String(),
      STRIPE_PRICE_ID_CLICKMAX_PERSONAL_UNLIMITED: Type.String(),

      VITE_PLATFORM_BASE_URL: HttpSchema,
      VITE_PAYMENTS_BASE_URL: HttpSchema,

      SEED_USER_EMAIL: Type.Optional(Type.String()),

      CLICKMAX_FINGERPRINT_SECRET_KEY: Type.String(),
      CLICKMAX_FINGERPRINT_ENABLED: Type.Boolean(),

      CLICKMAX_PAYMENTS_API_BASE_URL: HttpSchema,
      CLICKMAX_SELLER_NAME: Type.String({ default: 'Clickmax' }),
      CLICKMAX_SUPPORT_EMAIL: Type.String({ default: 'suporte@clickmax.io' }),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    StoragePluginOptionsSchema,
    ConfigurationSchema,
    AuthorizePluginOptionsSchema,
  ]),
)
