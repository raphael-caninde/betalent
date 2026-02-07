import { continueTrace, getClient, init, logger, type NodeOptions } from '@sentry/node'
import build from 'pino-abstract-transport'

export async function pinoSentryTransport(options: {
  /** @default 'msg' */
  messageKey?: string
  /** Only pass it if needed */
  sentry?: NodeOptions
}) {
  const messageKey = options.messageKey ?? 'msg'

  if (!getClient()) {
    if (!options.sentry) {
      throw new Error(
        'Sentry client is not initialized. Please provide a valid Sentry configuration.',
      )
    }

    // ensure that the Sentry options are set up correctly
    options.sentry._experiments ??= {}
    options.sentry._experiments.enableLogs = true

    init(options.sentry)
  }

  return build(async function loop(source) {
    for await (const {
      // pino fields to be ignored
      time,
      level,
      hostname,
      pid,
      [messageKey]: msg,

      // extra fields
      ...attributes
    } of source) {
      continueTrace(attributes, function trace() {
        if (level >= 60) return logger.fatal(msg, attributes)
        if (level >= 50) return logger.error(msg, attributes)
        if (level >= 40) return logger.warn(msg, attributes)
        if (level >= 20) return logger.info(msg, attributes)
        return logger.debug(msg, attributes)
      })
    }
  })
}
