import { AuthorizePluginOptionsSchema } from '@clickmax/auth/dist/options.js'
import { fromSchema } from '@clickmax/envs'
import { ConfigurationSchema } from '@clickmax/flows-engine/dist/util/configuration.js'
import { ClickmaxKyselyDbOptions, ClickmaxLogLevelSchema } from '@clickmax/models/base/schema'
import { ClickmaxSentryOptions } from '@clickmax/sentry/options'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_FLOWS_API_HOST: Type.String(),
      CLICKMAX_FLOWS_API_PORT: Type.Integer(),
      CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,
      CLICKMAX_OWNER_ID: Type.String(),
      CLICKMAX_API_OWNER_ID: Type.String(),
      CLICKMAX_REDIS_URL: Type.String(),
    }),

    ClickmaxKyselyDbOptions,
    ClickmaxSentryOptions,
    ConfigurationSchema,
    AuthorizePluginOptionsSchema,
  ]),
)
