import Fastify from 'fastify'
import ClickMaxAPI from './index.js'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL(import.meta.url))

export async function getServer(logger = true) {
  const server = Fastify({
    trustProxy: true,
    ...logger && {
      logger: {
        transport: !['production', 'staging'].includes(env.CLICKMAX_ENV) && {
          target: '@fastify/one-line-logger',
          options: {
            colorize: true,
            hideObject: false,
          },
        },
      },
    },
  })
  await server.register(ClickMaxAPI)
  return server
}

if (process.argv[1] === __dirname) {
  const server = await getServer(true)
  await server.listen({
    port: env.CLICKMAX_API_PORT ?? 3001,
    host: env.CLICKMAX_API_HOST ?? 'localhost',
  })
}
