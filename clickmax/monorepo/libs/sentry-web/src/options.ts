import { type Static, Type } from '@sinclair/typebox'

// Cannot import base models to avoid circular dependencies!
export type ClickmaxViteSentryOptions = Static<typeof ClickmaxViteSentryOptions>
export const ClickmaxViteSentryOptions = Type.Object({
  VITE_CLICKMAX_ENV: Type.String(),
  VITE_CLICKMAX_SENTRY_DSN: Type.String({ pattern: /^https:\/\/.+$/.source }),
  VITE_CLICKMAX_TRACES_PROXY_URL: Type.String({ pattern: /^https:\/\/.+$/.source }),
  VITE_BUILD_ID: Type.String({ default: 'trunk' }),
})
