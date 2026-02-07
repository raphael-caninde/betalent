import { init } from '@sentry/nextjs'

if (
  process.env.NEXT_PUBLIC_CLICKMAX_ENV === 'production' ||
  process.env.NEXT_PUBLIC_CLICKMAX_ENV === 'staging' ||
  process.env.NEXT_PUBLIC_CLICKMAX_ENV === 'prerelease'
) {
  init({
    dsn: process.env.NEXT_PUBLIC_CLICKMAX_SENTRY_DSN,
    environment: process.env.NEXT_PUBLIC_CLICKMAX_ENV,
    release: process.env.NEXT_PUBLIC_BUILD_ID,

    serverName: 'Payments Web',

    // TODO: Use a lower sample rate in production
    sampleRate: 1,
    tracesSampleRate: 1,

    attachStacktrace: true,
    includeLocalVariables: true,
    sendDefaultPii: true,

    // internal cluster urls and public clickmax urls
    tracePropagationTargets: [
      /^https?:\/\/k8s-.+\.amazonaws\.com/i,
      /^https?:\/\/.+\.clickmax\.(localhost|io|dev)/i,
    ],

    // experimental features
    _experiments: {
      enableLogs: true,
    },
  })
}
