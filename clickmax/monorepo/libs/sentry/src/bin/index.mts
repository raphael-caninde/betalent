import fs from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { fromSchema } from '@clickmax/envs'
import { ClickmaxSentryOptions } from '../options.mjs'
import { pinoSentryTransport } from './transport.js'

export async function run() {
  const serverName = process.argv.slice(2).join(' ')

  if (!serverName) {
    console.error('Usage: pino-sentry-stream Service Name')
    process.exit(1)
  }

  const envs = await fromSchema(ClickmaxSentryOptions)

  // https://github.com/pinojs/pino/pull/358
  if (!process.stdin.isTTY && !fs.fstatSync(process.stdin.fd).isFile()) {
    process.once('SIGINT', function noOp() {})
  }

  // If CMM_SENTRY_DISABLE is set, just pipe stdin to stdout
  if (envs.CMM_SENTRY_DISABLE) {
    await pipeline(process.stdin, process.stdout)
    return
  }

  const stream = await pinoSentryTransport({
    sentry: {
      dsn: envs.CLICKMAX_SENTRY_DSN,
      environment: envs.CLICKMAX_ENV,
      release: envs.BUILD_ID,

      serverName,

      // Should only send logs
      defaultIntegrations: false,
    },
  })

  await pipeline(process.stdin, stream)
}
