import { ClickmaxEnvSchema, fromSchema } from '@clickmax/envs'
import { ClickmaxLogLevelSchema } from '@clickmax/models/base/schema'
import { Type } from '@sinclair/typebox'

export const Env = fromSchema(
  Type.Object({
    CLICKMAX_ENV: ClickmaxEnvSchema,

    CLICKMAX_IOPAY_PROXY_HOST: Type.String({ default: '0.0.0.0' }),
    CLICKMAX_IOPAY_PROXY_PORT: Type.Integer({ default: 3018 }),

    CLICKMAX_LOG_LEVEL: ClickmaxLogLevelSchema,
    CLICKMAX_APP_COOKIE_DOMAIN: Type.String(),

    CLICKMAX_REDIS_URL: Type.String(),

    CLICKMAX_IOPAY_EMAIL: Type.String(),
    CLICKMAX_IOPAY_SECRET: Type.String(),
    CLICKMAX_IOPAY_SELLER_ID: Type.String(),

    LOCAL_SET_AUTO_PAID: Type.Boolean({ default: false }),
    CLICKMAX_SELLER_NAME: Type.String({ default: 'Clickmax' }),
    CLICKMAX_SUPPORT_EMAIL: Type.String({ default: 'suporte@clickmax.io' }),

    // Use these variables to test sending 'card.refused.v1' event
    TEST_CARD_REFUSED_ERROR_TOKENIZE: Type.Boolean({ default: false }),
    TEST_CARD_REFUSED_ERROR_MAKE_TRANSACTION: Type.Boolean({ default: false }),
  }),
)
