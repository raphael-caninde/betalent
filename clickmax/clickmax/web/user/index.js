import Fastify from 'fastify'
import ClickMaxAPI from '@clickmax/api'
// import Security from './core/security.js'
// import Caching from './core/caching.js'
import Frontend from './core/frontend.js'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL(import.meta.url))

export async function getServer () {
  const server = Fastify({
    trustProxy: true,
    logger: {
      transport: !['production', 'staging'].includes(env.CLICKMAX_ENV) && {
        target: '@fastify/one-line-logger',
        options: {
          colorize: true,
          hideObject: false,
        },
      },
    },
    pluginTimeout: 30_000,
  })
  // test
  // await server.register(Security)
  await server.register(ClickMaxAPI)
  // await server.register(Caching)
  await server.register(Frontend)
  return server
}

if (process.argv[1] === __dirname) {
  const server = await getServer()
  await server.listen({
    port: env.CLICKMAX_WEB_PORT ?? 3000,
    host: env.CLICKMAX_WEB_HOST ?? 'localhost'
  })
}
