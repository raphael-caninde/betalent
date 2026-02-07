import { BullMQInstrumentation } from '@appsignal/opentelemetry-instrumentation-bullmq'
import * as Sentry from '@sentry/node'
import type { ClickmaxSentryOptions } from './options.mjs'

export async function entrypoint(
  serviceName: string,
  envPromise: () => Promise<{
    Env: ClickmaxSentryOptions
  }>,
  indexFactoryPromise: () => Promise<unknown>,
  filter: Partial<Record<'bullmq', boolean>>,
) {
  if (Sentry.isEnabled()) {
    throw new Error('Sentry is already enabled. Please ensure it is only initialized once.')
  }

  // Increase the stack trace limit to capture more frames in errors
  Error.stackTraceLimit = Math.max(Error.stackTraceLimit, 100)

  try {
    const { Env } = await envPromise()

    if (Env.CLICKMAX_ENV !== 'development' && Env.CLICKMAX_ENV !== 'test') {
      Sentry.init({
        dsn: Env.CLICKMAX_SENTRY_DSN,
        environment: Env.CLICKMAX_ENV,
        release: Env.BUILD_ID,

        serverName: serviceName,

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

        // Add extra integrations
        openTelemetryInstrumentations: [
          filter.bullmq ? new BullMQInstrumentation() : undefined,
        ].filter((x) => x !== undefined),

        // experimental features
        _experiments: {
          enableLogs: true,
        },

        // ignore errors that generate high costs
        ignoreErrors: ['Error: no result', 'UnauthorizedError', 'BadRequestError'],
      })
    }
  } catch (error) {
    console.error(error)
    process.exit(1)
  }

  await indexFactoryPromise()
}

export function sentryOnChild(this: void, child: { setBindings(bindings: unknown): void }) {
  child.setBindings(Sentry.getTraceData())
}
