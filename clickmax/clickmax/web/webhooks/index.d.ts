import { createDispatcher } from './events.js'

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: ReturnType<typeof createDispatcher>
  }
}
