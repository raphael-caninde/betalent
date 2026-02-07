import 'dotenv/config'
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-proto'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import { CompressionAlgorithm } from '@opentelemetry/otlp-exporter-base'
import { NodeSDK, logs, tracing } from '@opentelemetry/sdk-node'
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'

declare global {
  /** Initialized Otel SDK */
  var OTEL_SDK: NodeSDK
}

const errorLogMessage = `
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴🔴
`

export const entrypoint = async function entrypoint(
  indexFactoryPromise: () => PromiseLike<unknown>
) {
  try {
    const sdk = otel(`dls-api-${process.env.NODE_ENV || 'development'}`)
    globalThis.OTEL_SDK = sdk

    sdk.start()
    await indexFactoryPromise()
  } catch (error) {
    await gracefulShutdown(error)
  }
}

function otel(serviceName: string) {
  if (globalThis.OTEL_SDK) {
    throw new Error('OTEL_SDK already initialized')
  }

  const compression = CompressionAlgorithm.NONE
  const concurrencyLimit = 2 ** 5

  const headers = {
    // 'signoz-access-token': process.env.SIGNOZ_TOKEN!,
  }

  const traceExporter = new OTLPTraceExporter({
    url: 'http://signoz.betalent.tech:4318/v1/traces',
    compression,
    headers,
    concurrencyLimit,
  })

  const logsExporter = new OTLPLogExporter({
    url: 'http://signoz.betalent.tech:4318/v1/logs',
    compression,
    headers,
    concurrencyLimit,
  })

  return new NodeSDK({
    serviceName,
    traceExporter,
    spanProcessors: [new tracing.BatchSpanProcessor(traceExporter)],
    logRecordProcessors: [new logs.BatchLogRecordProcessor(logsExporter)],
    instrumentations: loadInstrumentations(),
  })
}

function loadInstrumentations() {
  return [
    // Instrumentação automática HTTP
    new HttpInstrumentation({
      applyCustomAttributesOnSpan: (span) => {
        span.setAttribute('service.name', 'homerun-api')
        span.setAttribute('service.type', 'http')
      },
    }),

    // Auto-instrumentações
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-mysql': {
        enhancedDatabaseReporting: true,
      },
      '@opentelemetry/instrumentation-ioredis': {
        requireParentSpan: true,
      },
      '@opentelemetry/instrumentation-aws-sdk': {},
    }),
  ]
}

async function gracefulShutdown(error: unknown): Promise<never> {
  try {
    console.error(errorLogMessage, 'Fatal error occurred:', error, errorLogMessage)

    const forceExitTimeout = setTimeout(() => {
      console.error('Force exiting after timeout...')
      process.exit(1)
    }, 5000)

    // Shutdown OpenTelemetry SDK if initialized
    if (globalThis.OTEL_SDK) {
      console.info('Shutting down OpenTelemetry SDK...')
      await globalThis.OTEL_SDK.shutdown()
        .then(() => console.info('OpenTelemetry SDK shutdown complete'))
        .catch((err) => console.error('Error shutting down OpenTelemetry SDK:', err))
    }

    clearTimeout(forceExitTimeout)
    process.exit(1)
  } catch (shutdownError) {
    console.error('Error during graceful shutdown:', shutdownError)
    process.exit(1)
  }
}
