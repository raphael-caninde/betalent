import { fromSchema } from '@clickmax/envs'
import { Type } from '@sinclair/typebox'
import fastify, { type FastifyBaseLogger, type FastifyPluginAsync } from 'fastify'
import { sishPlugin } from './plugin.js'

/**
 * Configura um tunnel local para um servidor público do ngrok.
 */
export async function tunneledFastify<F extends boolean>(
  plugin: FastifyPluginAsync,
  logger: FastifyBaseLogger | true,
  forward: F,
) {
  const app = fastify({
    logger: !logger,
    loggerInstance: typeof logger === 'boolean' ? undefined : logger,
  })

  await app.register(plugin)

  if (forward) {
    const envs = fromSchema(Type.Object({ CLICKMAX_SISH_URL: Type.String() }))

    if (!envs.CLICKMAX_SISH_URL.startsWith('ssh://')) {
      throw new Error('CLICKMAX_SISH_URL must start with ssh://')
    }

    app.register(sishPlugin, {
      connectionUrl: envs.CLICKMAX_SISH_URL,
    })
  }

  await app.listen({
    // random port
    port: 0,
    // any host
    host: '0.0.0.0',
  })

  return app
}
