import { execSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'

import fastifyCors from '@fastify/cors'
import FastifyMultipart from '@fastify/multipart'
// import fastifyRateLimit from '@fastify/rate-limit'
import fastifyRedis from '@fastify/redis'
import fastifySensible from '@fastify/sensible'
import fastifyStatic from '@fastify/static'
import fastifySwagger from '@fastify/swagger'
import fastifyUnderPressure from '@fastify/under-pressure'
import fastifyWebsocket from '@fastify/websocket'
import fastifyScalar from '@scalar/fastify-api-reference'
import type { FastifyInstance } from 'fastify'

import { Type } from '@sinclair/typebox'
import { sql } from 'kysely'
import { HealthStatus } from 'medicus'
import { fastifyMedicusPlugin } from 'medicus/fastify.js'
import { nodeMedicusPlugin } from 'medicus/node.js'

import { AIFastifyPlugin } from '@module/ai/plugin.js'
import { EnterpriseFastifyPlugin } from '@module/enterprise/plugin.js'
import { FarmFastifyPlugin } from '@module/farm/plugin.js'
import { IdentityFastifyPlugin } from '@module/identity/plugin.js'
import { DatabaseFastifyPlugin } from '@shared/database/plugin.js'
import { ErrorHandlerPlugin } from '@shared/http/error-handler.js'
import { FastifyPlugin, createPlugin } from '@shared/http/fastify-plugin.js'
import { SessionFastifyPlugin } from '@shared/http/session.js'
import { WebsocketFastifyPlugin } from '@shared/http/websocket/plugin.js'
import { Env } from '@shared/lib/environment.js'
import { RabbitMQFastifyPlugin } from '@shared/rabbitmq/plugin.js'
import { AgentPlugin } from 'agent-bootstrap.plugin.js'

export interface BackendInstance extends FastifyInstance {}

export class BackendPlugin extends FastifyPlugin<BackendInstance> {
  protected override async plugin(app: BackendInstance) {
    if (Env.ENV === 'development') {
      await app.register(fastifySwagger, {
        mode: 'dynamic',
        openapi: {
          openapi: '3.1.0',
          info: {
            title: 'Psyche API',
            version: '1.0.0',
          },
          components: {
            securitySchemes: {
              bearerAuth: {
                type: 'http',
                scheme: 'bearer',
              },
            },
          },
          servers: [
            {
              url: 'https://api.psyche.localhost',
              description: 'API Server [DEV]',
            },
            {
              url: 'https://api-stage.turing.com.br',
              description: 'API Server [STAGE]',
            },
          ],
        },
        refResolver: {
          buildLocalReference(json, _, __, i) {
            return String(json.$id || json.$title || json.name || `def-${i}`)
          },
        },
      })

      await app.register(fastifyScalar, { routePrefix: '/reference' })

      app.addHook('onListen', async () => {
        await writeFile('openapi.json', JSON.stringify(app.swagger(), null, 2))
        app.log.debug('OpenAPI file created')
      })

      app.get('/openapi.json', { schema: { hide: true } }, async () => {
        return app.swagger()
      })
    }

    await app.register(fastifyUnderPressure, {
      maxEventLoopDelay: 1000,
      maxHeapUsedBytes: 1000000000,
      maxRssBytes: 1000000000,
      maxEventLoopUtilization: 0.98,
    })

    // Remover comentário após o evento.
    // Para evitar problemas com 120+ pessoas no mesmo wi-fi.
    // await app.register(fastifyRateLimit, {
    //   max: 100,
    //   timeWindow: '1 minute',
    //   allowList(req) {
    //     const { token } = req.query as { token?: string }

    //     return token === Env.RATE_LIMIT_BYPASS_TOKEN
    //   },
    // })

    await app.register(fastifyCors, {
      origin: (_, cb) => cb(null, true),
      credentials: true,
      hook: 'onRequest',
    })

    await app.register(fastifySensible, { sharedSchemaId: 'HttpError' })

    await app.register(fastifyRedis, {
      host: Env.REDIS_HOST,
      port: Env.REDIS_PORT,
      tls: Env.REDIS_TLS ? {} : undefined,
    })

    await app.register(fastifyWebsocket)
    await app.register(FastifyMultipart)

    if (Env.RABBITMQ_URL) {
      await app.register(createPlugin(RabbitMQFastifyPlugin))
    }

    await app.register(createPlugin(SessionFastifyPlugin))
    await app.register(createPlugin(DatabaseFastifyPlugin))
    await app.register(createPlugin(WebsocketFastifyPlugin))
    await app.register(createPlugin(ErrorHandlerPlugin))

    await app.register(AgentPlugin)

    await app.register(createPlugin(IdentityFastifyPlugin), { prefix: '/identity' })
    await app.register(createPlugin(FarmFastifyPlugin), { prefix: '/identity' })
    await app.register(createPlugin(AIFastifyPlugin), { prefix: '/ai' })
    await app.register(createPlugin(EnterpriseFastifyPlugin), { prefix: '/enterprise' })

    await app.register(fastifyStatic, {
      root: join(process.cwd(), 'temp'),
      prefix: '/assets',
      allowedPath(_pathName, _root, req) {
        const { token } = req.query as { token?: string }

        return token === Env.RATE_LIMIT_BYPASS_TOKEN
      },
    })

    // Health check plugin
    await app.register(fastifyMedicusPlugin, {
      debug: true,
      route: {
        url: '/-/health',
        schema: {
          headers: Type.Object({
            [Env.INTERNAL_TOKEN_HEADER]: Type.Optional(
              Type.String({ examples: [Env.INTERNAL_TOKEN_SECRET] }),
            ),
          }),
        },
        authentication: 'internal',
      },
      plugins: [nodeMedicusPlugin()],
      checkers: {
        async database(ctx) {
          await sql`SELECT 1`.execute(ctx.db)
        },
        async redis(ctx) {
          await ctx.redis.ping()
        },
        git() {
          return {
            status: HealthStatus.HEALTHY,
            debug: { commit: execSync('git rev-parse HEAD').toString().trim() },
          }
        },
      },
    })

    if (Env.ENV === 'development') {
      app.log.trace(`Routes\n${app.printRoutes()}`)
    }
  }
}
