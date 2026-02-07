import { isMainThread } from 'node:worker_threads'

import { fastify } from 'fastify'

import closeWithGrace from 'close-with-grace'

import { BackendPlugin } from './plugin.js'

import { createPlugin } from '@shared/http/fastify-plugin.js'
import { Env } from '@shared/lib/environment.js'

// Ensures this file is not executed in test context
if (process.env.NODE_TEST_CONTEXT) {
  throw new Error('This file should not be executed in test context')
}

// Ensures this file is not executed in worker context
if (!isMainThread) {
  throw new Error('This file should not be executed in worker context')
}

const app = fastify({
  logger: {
    level: Env.LOG_LEVEL,
  },
})

// Cancelling the close listeners
app.addHook('onClose', async () => {
  closeListeners.uninstall()
})

// Delay is the number of milliseconds for the graceful close to finish
const closeListeners = closeWithGrace({ delay: 500 }, async ({ err, manual, signal }) => {
  if (err) {
    app.log.error(err, 'CloseWithGrace')
  } else {
    app.log.info({ manual, signal }, 'CloseWithGrace')
  }

  await app.close()
})

app.register(createPlugin(BackendPlugin))

await app.listen({
  host: Env.HOST,
  port: Env.PORT,
  listenTextResolver:
    Env.ENV === 'development'
      ? () => 'Server listening at https://api.psyche.localhost'
      : undefined,
})
