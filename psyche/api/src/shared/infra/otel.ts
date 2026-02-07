import type { Span } from '@opentelemetry/api'
import { OTLPLogExporter } from '@opentelemetry/exporter-logs-otlp-proto'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import { CompressionAlgorithm } from '@opentelemetry/otlp-exporter-base'
import { NodeSDK, logs, tracing } from '@opentelemetry/sdk-node'
import { Env } from '@shared/lib/environment.js'
import type { FastifyRequest } from 'fastify'

import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)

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

const list = [
  {
    dependent: 'pg',
    factory: () => [
      new (require('@opentelemetry/instrumentation-pg').PgInstrumentation)({
        enhancedDatabaseReporting: true,
        addSqlCommenterCommentToQueries: true,
      }),
    ],
  },

  {
    dependent: 'ioredis',
    factory: () => [
      new (require('@opentelemetry/instrumentation-ioredis').IORedisInstrumentation)({
        requireParentSpan: true,
      }),
    ],
  },

  {
    dependent: 'pino',
    factory: () => [new (require('@opentelemetry/instrumentation-pino').PinoInstrumentation)()],
  },

  {
    dependent: 'fastify',
    factory: () => [
      new (require('@opentelemetry/instrumentation-http').HttpInstrumentation)({}),
      // Devido ao nosso uso misturado de CJS e ESM, este pacote é um fix temporário
      // que resolve o problema do otel não estar sendo aplicado ao export. Este fix
      // funciona apenas para import { fastify } from 'fastify', qualquer outro import
      // que não resolva para o named export do fastify não será instrumentado.
      new (require('@arthurfiorette/instrumentation-fastify').FastifyInstrumentation)({
        requestHook(
          span: Span,
          info: {
            request: FastifyRequest
          },
        ) {
          if (!info.request.session?.user) {
            span.setAttribute('user.id', 'anonymous')
            return
          }

          span.setAttributes({
            'user.id': info.request.session.user.id,
          })
        },
      }),
    ],
  },

  {
    dependent: 'aws-sdk',
    factory: () => [new (require('@opentelemetry/instrumentation-aws-sdk').AwsInstrumentation)()],
  },
] as const

type InstrumentationFilters = {
  [T in (typeof list)[number]['dependent']]?: boolean
}

export const entrypoint = async function entrypoint(
  serviceName: string,
  indexFactoryPromise: () => PromiseLike<unknown>,
  filter: InstrumentationFilters = {},
) {
  try {
    const sdk = otel(serviceName, filter)
    globalThis.OTEL_SDK = sdk

    if (Env.ENV !== 'test') {
      sdk.start()
      await indexFactoryPromise()
    }
  } catch (error) {
    await gracefulShutdown(error)
  }
}

function otel(serviceName: string, filter: InstrumentationFilters) {
  if (globalThis.OTEL_SDK) {
    throw new Error('OTEL_SDK already initialized')
  }

  const compression = CompressionAlgorithm.NONE
  const concurrencyLimit = 2 ** 5

  const headers = {
    Authorization: `Bearer ${Env.AXIOM_API_TOKEN}`,
    'X-Axiom-Dataset': Env.AXIOM_DATASET,
  }

  const traceExporter = new OTLPTraceExporter({
    url: 'https://api.axiom.co/v1/traces',
    compression,
    headers,
    concurrencyLimit,
  })

  const logsExporter = new OTLPLogExporter({
    url: 'https://api.axiom.co/v1/logs',
    compression,
    headers,
    concurrencyLimit,
  })

  return new NodeSDK({
    serviceName,
    traceExporter,
    spanProcessors: [new tracing.BatchSpanProcessor(traceExporter)],
    logRecordProcessors: [new logs.BatchLogRecordProcessor(logsExporter)],
    instrumentations: loadInstrumentations(filter),
  })
}

function loadInstrumentations(filter: InstrumentationFilters) {
  const present = new Set()
  const instrumentations = []

  for (const { dependent, factory } of list) {
    if (filter[dependent] === false) {
      continue
    }

    const resolved = safeResolve(dependent)

    // module not present
    if (!resolved) {
      continue
    }

    // module already loaded
    if (require.cache[resolved]) {
      continue
    }

    // add instrumentations
    for (const instrumentation of factory()) {
      if (present.has(instrumentation.constructor)) {
        continue
      }

      present.add(instrumentation.constructor)
      instrumentations.push(instrumentation)
    }
  }

  // Triggers require hooks
  for (const { dependent } of list) {
    require(dependent)
  }

  return instrumentations
}

function safeResolve(name: string) {
  try {
    return require.resolve(name)
  } catch {
    return undefined
  }
}

async function gracefulShutdown(error: unknown): Promise<never> {
  try {
    // biome-ignore lint/suspicious/noConsole:
    console.error(errorLogMessage, 'Fatal error occurred:', error, errorLogMessage)

    const forceExitTimeout = setTimeout(() => {
      // biome-ignore lint/suspicious/noConsole:
      console.error('Force exiting after timeout...')
      process.exit(1)
    }, 5000)

    // Shutdown OpenTelemetry SDK if initialized
    if (globalThis.OTEL_SDK) {
      // biome-ignore lint/suspicious/noConsole:
      console.info('Shutting down OpenTelemetry SDK...')
      await globalThis.OTEL_SDK.shutdown()
        // biome-ignore lint/suspicious/noConsole:
        .then(() => console.info('OpenTelemetry SDK shutdown complete'))
        // biome-ignore lint/suspicious/noConsole:
        .catch((err) => console.error('Error shutting down OpenTelemetry SDK:', err))
    }

    clearTimeout(forceExitTimeout)
    process.exit(1)
  } catch (shutdownError) {
    // biome-ignore lint/suspicious/noConsole:
    console.error('Error during graceful shutdown:', shutdownError)
    process.exit(1)
  }
}
