import type { FastifyInstance } from 'fastify'
import { fastify } from 'fastify'
import { expect } from 'vitest'

/**
 * Configura um tunnel local para um servidor público do ngrok.
 */
export async function createTestServer(fac: (app: FastifyInstance) => Promise<void>) {
  const app = fastify({ logger: false })

  await app.register(fac)

  await app.listen({
    port: 0, // random port
    host: '0.0.0.0',
  })

  const address = app.server.address()

  if (!address) {
    throw new Error('Server not listening')
  }

  const port =
    typeof address === 'string' ? Number.parseInt(address.split(':')[2]!, 10) : address.port

  expect(port).not.toBeNaN()

  return {
    url: `http://localhost:${port}`,
    async [Symbol.asyncDispose]() {
      await app.close()
    },
  }
}
