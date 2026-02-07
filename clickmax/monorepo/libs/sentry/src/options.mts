import { type Static, Type } from '@sinclair/typebox'

// Cannot import base models to avoid circular dependencies!
export type ClickmaxSentryOptions = Static<typeof ClickmaxSentryOptions>
export const ClickmaxSentryOptions = Type.Object({
  CLICKMAX_ENV: Type.String(),
  CLICKMAX_SENTRY_DSN: Type.String({ pattern: /^https:\/\/.+$/.source }),
  BUILD_ID: Type.String({ default: 'trunk' }),
  CMM_SENTRY_DISABLE: Type.Boolean({ default: false }),
})
