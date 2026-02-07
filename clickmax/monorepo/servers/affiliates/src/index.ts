import { isMainThread } from 'node:worker_threads'
import { Sentry, sentryOnChild } from '@clickmax/sentry'
import closeWithGrace from 'close-with-grace'
import { fastify } from 'fastify'
import { affiliatesBackendPlugin } from './plugin.js'
import { Env } from './util/environment.js'

// Ensures this file is not executed in test context
if (Env.CLICKMAX_ENV === 'test') {
  throw new Error('This file should not be executed in test context')
}

// Ensures this file is not executed in worker context
if (!isMainThread) {
  throw new Error('This file should not be executed in worker context')
}

const app = fastify({
  trustProxy: true,
  disableRequestLogging: Sentry.isEnabled(),
  logger: {
    level: Env.CLICKMAX_LOG_LEVEL,
    onChild: sentryOnChild,
  },
})

// Handler for uncaught exceptions
Sentry.setupFastifyErrorHandler(app)

// Registers our backend
app.register(affiliatesBackendPlugin)

// Delay is the number of milliseconds for the graceful close to finish
const closeListeners = closeWithGrace({ delay: 500 }, async ({ err }) => {
  if (err) {
    app.log.error(err)
  }

  await app.close()
})

// Cancelling the close listeners
app.addHook('onClose', async () => {
  closeListeners.uninstall()
})

// Starts the server
app.listen({
  port: Env.CLICKMAX_AFFILIATES_PORT,
  host: Env.CLICKMAX_AFFILIATES_HOST,
})
