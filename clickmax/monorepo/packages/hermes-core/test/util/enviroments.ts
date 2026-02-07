import { fromSchema } from '@clickmax/envs'
import {
  ClickmaxKyselyDbOptions,
  HttpsSchema,
  NumericString,
  TelephoneSchema,
} from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const TestEnv = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_HERMES_TEST_ZAPI_INSTANCE_ID: Type.String(),
      CLICKMAX_HERMES_TEST_ZAPI_PHONE_NUMBER: TelephoneSchema,
      CLICKMAX_HERMES_TEST_ZAPI_PHONE_TARGET: TelephoneSchema,
      CLICKMAX_HERMES_TEST_ZAPI_SECURITY_TOKEN: Type.String(),
      CLICKMAX_HERMES_TEST_ZAPI_TOKEN: Type.String(),

      CLICKMAX_HERMES_ZAPI_SECURITY_TOKEN: Type.String(),
      CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN: Type.String(),

      CLICKMAX_HERMES_TEST_TELEGRAM_BOT_TOKEN: Type.String(),
      CLICKMAX_HERMES_TEST_TELEGRAM_TARGET_CHAT_ID: NumericString,

      CLICKMAX_REDIS_URL: Type.String(),

      CLICKMAX_INTERNAL_SECRET: Type.String({ minLength: 3 }),
      CLICKMAX_INTERNAL_HEADER: Type.String({ pattern: /^[a-z]{3,}$/gm.source }),
      CLICKMAX_INTERNAL_HEADER_OID: Type.String({ pattern: /^[a-z]{4,}$/gm.source }),

      CLICKMAX_POSTMARK_ACCOUNT_TOKEN: Type.String(),
      CLICKMAX_POSTMARK_TRANSACTIONAL_SERVER_TOKEN: Type.String(),
      CLICKMAX_POSTMARK_VALID_DOMAINS: Type.Array(Type.String(), {
        separator: ',',
        default: ['bilhon.tech', 'clickmax.io', 'clickmax.dev'],
      }),

      VITE_HERMES_API_BASE_URL: HttpsSchema,
    }),
    ClickmaxKyselyDbOptions,
  ]),
)
