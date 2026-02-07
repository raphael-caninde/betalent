import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { fromSchema } from '@clickmax/envs'
import { ConfigurationSchema } from '@clickmax/hermes-core/dist/util/configuration.js'
import { ClickmaxKyselyDbOptions, ClickmaxLogLevelSchema } from '@clickmax/models/base/schema'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,

      CLICKMAX_HERMES_API_HOST: Type.String(),
      CLICKMAX_HERMES_API_PORT: Type.Integer(),

      CLICKMAX_REDIS_URL: Type.String(),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    ConfigurationSchema,
    AuthorizePluginOptionsSchema,
  ]),
)
