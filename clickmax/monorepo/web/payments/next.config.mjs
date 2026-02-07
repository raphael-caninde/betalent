//@ts-check

import { ClickmaxEnvSchema, fromSchema, HttpSchema } from '@clickmax/envs'
import { withSentryConfig } from '@sentry/nextjs'
import { Type } from '@sinclair/typebox'

const Env = fromSchema(
  Type.Object({
    CLICKMAX_PAYMENTS_API_BASE_URL: HttpSchema,
    NEXT_PUBLIC_BUILD_ID: Type.String({ default: 'trunk' }),
    NEXT_PUBLIC_CLICKMAX_ENV: ClickmaxEnvSchema,
    NEXT_PUBLIC_CLICKMAX_PAYMENTS_API_URI: HttpSchema,
    NEXT_PUBLIC_CLICKMAX_SENTRY_DSN: Type.String({ pattern: /^https:\/\/.+$/.source }),
    NEXT_PUBLIC_CLICKMAX_TRACES_PROXY_URL: Type.String({ pattern: /^https:\/\/.+$/.source }),
    NEXT_PUBLIC_FINGERPRINT: Type.String(),
    NEXT_PUBLIC_GOOGLE_RECAPTCHA_KEY: Type.String(),
    SENTRY_AUTH_TOKEN: Type.String(),
    SENTRY_ORG: Type.String(),
    SENTRY_PROJECT_MONOREPO_NEXTJS: Type.String(),
  }),
)

if (Env.NEXT_PUBLIC_CLICKMAX_ENV === 'development') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
}

// Sentry only checks for next15
process.env.SENTRY_SUPPRESS_GLOBAL_ERROR_HANDLER_FILE_WARNING = '1'

const isRelease =
  Env.NEXT_PUBLIC_CLICKMAX_ENV === 'production' ||
  Env.NEXT_PUBLIC_CLICKMAX_ENV === 'staging' ||
  Env.NEXT_PUBLIC_CLICKMAX_ENV === 'prerelease'

export default withSentryConfig(
  {
    env: Env,
    images: {
      remotePatterns: [
        {
          protocol: 'https',
          hostname: '**',
          port: '',
          pathname: '**',
        },
      ],
    },
    experimental: {
      instrumentationHook: true,
    },
  },
  {
    org: Env.SENTRY_ORG,
    project: Env.SENTRY_PROJECT_MONOREPO_NEXTJS,
    authToken: Env.SENTRY_AUTH_TOKEN,
    release: {
      create: isRelease,
      name: Env.NEXT_PUBLIC_BUILD_ID,
      deploy: {
        env: Env.NEXT_PUBLIC_CLICKMAX_ENV,
      },
    },
    tunnelRoute: '/monitoring',
    silent: !isRelease,
    telemetry: false,
    widenClientFileUpload: true,
    sourcemaps: {
      deleteSourcemapsAfterUpload: isRelease,
    },
  },
)
