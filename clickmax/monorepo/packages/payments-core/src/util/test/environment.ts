import { fromSchema } from '@clickmax/envs'
import { ClickmaxKyselyDbOptions } from '@clickmax/models/base'
import { StoragePluginOptionsSchema } from '@clickmax/storage/dist/options.js'
import { Type } from '@sinclair/typebox'

export const TestEnv = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_REDIS_URL: Type.String(),
      CLICKMAX_INTERNAL_SECRET: Type.String({ minLength: 3 }),
      CLICKMAX_INTERNAL_HEADER: Type.String({ pattern: /^[a-z]{3,}$/gm.source }),
      CLICKMAX_INTERNAL_HEADER_OID: Type.String({ pattern: /^[a-z]{4,}$/gm.source }),
      CLICKMAX_DEFAULT_BOLETO_DUE_DAYS: Type.Integer({ default: 7 }),
      CLICKMAX_TEST_IOPAY: Type.Optional(Type.Boolean()),
      CLICKMAX_TEST_REPORT: Type.Optional(Type.Boolean()),
      CLICKMAX_TEST_PROCESS_CHECKOUT_OFFER: Type.Optional(Type.Boolean()),
      CLICKMAX_PAYMENTS_COOKIE_EXPIRES_IN_MS: Type.Integer({
        default: 1000 * 60 * 60,
      }),
      CLICKMAX_STRIPE_API_SECRET_KEY: Type.String(),
    }),

    ClickmaxKyselyDbOptions,
    StoragePluginOptionsSchema,
  ]),
)
