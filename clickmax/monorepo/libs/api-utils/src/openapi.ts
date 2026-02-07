import { CMConstants } from '@clickmax/constants'
import '@fastify/swagger'
import fs from 'node:fs'
import type { ClickmaxEnvSchema } from '@clickmax/envs'
import fastifySwagger from '@fastify/swagger'
import fastifyScalar from '@scalar/fastify-api-reference'
import type { onRequestAsyncHookHandler } from 'fastify'
import { tp } from './tp.js'

export interface OpenApiPluginOptions {
  title: string
  CLICKMAX_ENV: ClickmaxEnvSchema
}

export const openApiPlugin = tp<OpenApiPluginOptions>(
  async (app, options) => {
    const info = {
      version: '1.0.0',
      title: `${options.title} Clickmax API`,
      description: `Internal API documentation for ${options.title} API`,
      termsOfService: 'https://clickmax.io/termos-de-uso',
      license: {
        name: 'Proprietary',
        url: 'https://clickmax.io',
      },
    }

    // The swagger plugin with a better local reference resolver
    await app.register(fastifySwagger, {
      mode: 'dynamic',
      openapi: {
        openapi: '3.1.0',
        info,
      },
      refResolver: {
        buildLocalReference(json, _, __, i) {
          return String(json.$id || json.$title || json.name || `def-${i}`)
        },
      },
    })

    // Allow all test/development requests to access the OpenAPI documentation
    // but only admin users in production/staging
    const onRequest: onRequestAsyncHookHandler | undefined =
      options.CLICKMAX_ENV === 'development'
        ? undefined
        : async (request, reply) => {
            //@ts-expect-error - might be present or not
            const user = request.session?.user

            if (user && (user.admin || user.template)) {
              return
            }

            return reply.callNotFound()
          }

    await app.register(fastifyScalar, {
      routePrefix: '/reference',
      configuration: {
        favicon: 'https://clickmax.io/favicon.ico',
        title: info.title,
      },
      hooks: {
        onRequest,
      },
    })

    // Serve the OpenAPI file
    app.get(
      `/${CMConstants.OpenAPI.filename}`,
      {
        onRequest,
        schema: { hide: true },
      },
      async () => {
        return app.swagger({ yaml: true })
      },
    )

    // Creates the OpenAPI file
    if (options.CLICKMAX_ENV === 'development') {
      app.addHook('onListen', async () => {
        try {
          await fs.promises.writeFile(CMConstants.OpenAPI.filename, app.swagger({ yaml: true }))
          app.log.debug(`Updated ${CMConstants.OpenAPI.filename}`)
        } catch (err) {
          app.log.error(err, 'Error creating OpenAPI file')
        }

        if (process.env.CMM_OPENAPI_STOP_SERVER === '1') {
          app.log.info('Stopping server after creating OpenAPI file')
          process.kill(process.ppid, 'SIGTERM')
          process.kill(process.pid, 'SIGTERM')
        }
      })
    }
  },
  {
    name: 'clickmaxOpenApi',
    fastify: '5.x',
  },
)
