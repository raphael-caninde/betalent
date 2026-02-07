import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { ClickHouseKyselyPluginOptionsSchema } from '@clickmax/clickhouse/dist/options.js'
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

      CLICKMAX_TEMIS_PORT: Type.Integer(),
      CLICKMAX_TEMIS_HOST: Type.String(),

      CLICKMAX_PRODUCTS_BASE_URL: HttpSchema,
      CLICKMAX_AFFILIATES_BASE_URL: HttpSchema,
      CLICKMAX_HERMES_API_BASE_URL: HttpSchema,
      CLICKMAX_FUNNELS_API_BASE_URL: HttpSchema,

      CLICKMAX_TEMIS_MOBILE_ENCRYPTION_TOKEN: Type.String({ maxLength: 32, minLength: 32 }),

      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_URL: Type.String(),
      CLICKMAX_WORKERS_REDIS_NAMESPACE: Type.String({ default: 'bullmq' }),

      CLICKMAX_API_ELEVIO_SECRET: Type.String(),

      CLICKMAX_MIFGE_PLAN: Type.String({ default: 'cx-mifge-6m' }),
      CLICKMAX_FUNNELBUILDER_PLAN: Type.String({ default: 'cx-funnelbuilder' }),

      CLICKMAX_MAIL_FROM_CONTATO: EmailSchema,

      CLICKMAX_TRUSTED_EMAIL_DOMAINS: Type.Array(Type.String({ pattern: /^@/.source }), {
        separator: ',',
        default: [
          '@betalent.tech',
          '@bemobile.tech',
          '@bilhon.tech',
          '@clickmax.io',
          '@sollostech.com',
          '@scoder.com.br',
        ],
      }),

      // Taxa que o clickamx cobra sobra as transações
      CLICKMAX_FEE: Type.Integer({ default: 6, maximum: 100, minimum: 0 }),

      CLICKMAX_TRUSTED_EXPORT_LEAD_CSV_DETAILED_EMAILS: Type.Array(EmailSchema, {
        separator: ',',
        default: ['leandro@inkmustache.com'],
      }),

      CLICKMAX_DOMAIN: Type.String(),

      CLICKMAX_HELP_CENTER_URL: Type.String({ default: 'https://clickmax.elevio.help' }),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    StoragePluginOptionsSchema,
    AuthorizePluginOptionsSchema,
    ClickHouseKyselyPluginOptionsSchema,
  ]),
)
