import { fastify } from 'fastify'
import { adminBackendPlugin } from '../../plugin.js'
import { Env } from '../environment.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export async function createTestFastifyInstance(listen = false) {
  const app = fastify({
    logger: {
      transport: { target: 'pino-pretty' },
      level: 'error', // only prints out errors in the test console
    },
  })

  await app.register(adminBackendPlugin)

  await app.dispatcher.registerService()

  if (listen) {
    await app.listen({
      port: 0, // random port
      host: '0.0.0.0',
    })
  }

  return app
}
