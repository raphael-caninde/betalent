import {
  captureRouterTransitionStart,
  consoleLoggingIntegration,
  init,
  replayCanvasIntegration,
  replayIntegration,
} from '@sentry/nextjs'

if (
  process.env.NEXT_PUBLIC_CLICKMAX_ENV === 'production' ||
  process.env.NEXT_PUBLIC_CLICKMAX_ENV === 'staging' ||
  process.env.NEXT_PUBLIC_CLICKMAX_ENV === 'prerelease'
) {
  const clickmaxRegex = /^https?:\/\/.+\.clickmax\.(localhost|io|dev)/i

  init({
    dsn: process.env.NEXT_PUBLIC_CLICKMAX_SENTRY_DSN,
    environment: process.env.NEXT_PUBLIC_CLICKMAX_ENV,
    release: process.env.NEXT_PUBLIC_BUILD_ID,

    // TODO: Use a lower sample rate in production
    sampleRate: 1,
    tracesSampleRate: 1,

    attachStacktrace: true,
    sendDefaultPii: true,

    // public clickmax urls
    tracePropagationTargets: [clickmaxRegex],

    replaysSessionSampleRate: 0.05,
    replaysOnErrorSampleRate: 0.5,

    integrations: [
      replayIntegration({
        networkDetailAllowUrls: [clickmaxRegex],
        maskAllText: false,
        maskAllInputs: true,
        blockAllMedia: false,
        mask: ['.sentry-hide'],
      }),
      replayCanvasIntegration(),
      consoleLoggingIntegration(),
    ],

    // experimental features
    _experiments: {
      enableLogs: true,
    },
  })
}

export const onRouterTransitionStart = captureRouterTransitionStart
