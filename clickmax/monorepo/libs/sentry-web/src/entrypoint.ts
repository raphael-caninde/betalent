import {
  type BrowserOptions,
  consoleLoggingIntegration,
  init,
  replayCanvasIntegration,
  replayIntegration,
} from '@sentry/react'

const clickmaxRegex = /^https?:\/\/.+\.clickmax\.(localhost|io|dev)/i

export function entrypoint(
  dsn: string,
  environment: string,
  buildId: string,
  tunnel: string,

  // biome-ignore lint/complexity/noBannedTypes: needed here
  integrations: Exclude<BrowserOptions['integrations'], Function | undefined>,
) {
  if (environment !== 'development' && environment !== 'test') {
    init({
      dsn,
      environment,
      release: buildId,

      // TODO: Use a lower sample rate in production
      sampleRate: 1,
      tracesSampleRate: 1,

      attachStacktrace: true,
      sendDefaultPii: true,

      // public clickmax urls
      tracePropagationTargets: [clickmaxRegex],
      tunnel,

      replaysSessionSampleRate: 0.05,
      replaysOnErrorSampleRate: 0.5,

      integrations: [
        ...integrations,

        // default integrations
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
}
