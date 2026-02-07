import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { translateError } from '@shared/lib/translate-error.js'
import { parse, serialize } from '@shared/lib/typebox-utils.js'
import { Type } from '@sinclair/typebox'
import type { FastifyBaseLogger, FastifyError, FastifyInstance, FastifyRequest } from 'fastify'
import type { RawData } from 'ws'
import { WebsocketInputSchema, WebsocketOutputSchema } from './schemas.js'

type WebsocketInput = { [T in typeof WebsocketInputSchema.static as T['type']]: T['data'] }

interface WebsocketPlugin {
  wsAddProcessor: <T extends keyof WebsocketInput>(
    type: T,
    processor: (
      data: WebsocketInput[T],
      userSession: NonNullable<FastifyRequest['session']['user']>,
    ) => Promise<typeof WebsocketOutputSchema.static>,
  ) => void
}

declare module 'fastify' {
  interface FastifyInstance extends WebsocketPlugin {}
}

export interface WebsocketFastifyInstance extends FastifyInstance {}

export class WebsocketFastifyPlugin extends FastifyPlugin<WebsocketFastifyInstance> {
  override dependencies = ['@fastify/websocket']
  override encapsulate = false

  protected override async plugin(scope: WebsocketFastifyInstance) {
    const wsProcessor = new WebsocketProcessor()

    scope.decorate('wsAddProcessor', wsProcessor.addProcessor.bind(wsProcessor))

    scope.addSchema(
      Type.Object(
        {
          input: Type.Union([WebsocketInputSchema], {
            description: 'Schema que define os dados que podem ser enviados para o websocket',
          }),
          output: Type.Union([WebsocketOutputSchema], {
            description: 'Schema que define os dados que podem ser recebidos do websocket',
          }),
        },
        { $id: 'Websocket' },
      ),
    )

    scope.get(
      '/ws/',
      {
        schema: {
          tags: ['ws'],
          response: {
            '2xx': {
              $ref: 'Websocket',
              description: 'Use o protocolo wss:// para a conexão',
            },
          },
        },
        websocket: true,
        authentication: true,
      },
      async (socket, req) => {
        socket.on('message', async (message) => {
          try {
            // FIXME: remover ! no user
            const response = await wsProcessor.processMessage(message, req.session.user!, scope.log)
            const [error, data] = serialize(WebsocketOutputSchema, response)

            if (error) {
              const errorResponse = await translateError(error as FastifyError, req)
              scope.log.error(errorResponse, 'WS Error')
              socket.send(JSON.stringify(errorResponse))
              return
            }
            socket.send(data)
          } catch (error) {
            const errorResponse = await translateError(error as FastifyError, req)
            scope.log.error(errorResponse, 'WS Error')
            socket.send(JSON.stringify(errorResponse))
          }
        })

        socket.on('error', async (error) => {
          const errorResponse = await translateError(error as FastifyError, req)
          scope.log.error(errorResponse, 'WS Error')
        })
      },
    )
  }
}

class WebsocketProcessor {
  private processors!: Record<
    keyof WebsocketInput,
    (
      data: WebsocketInput[keyof WebsocketInput],
      userSession: NonNullable<FastifyRequest['session']['user']>,
    ) => Promise<typeof WebsocketOutputSchema.static>
  >

  addProcessor: WebsocketPlugin['wsAddProcessor'] = (type, processor) => {
    if (!this.processors) {
      // @ts-expect-error:
      this.processors = {}
    }

    if (this.processors[type]) {
      throw new Error(`Processor for type ${type} already exists`)
    }

    this.processors[type] = processor as (typeof this.processors)[typeof type]
  }

  async processMessage(
    message: RawData,
    userSession: NonNullable<FastifyRequest['session']['user']>,
    log: FastifyBaseLogger,
  ): Promise<typeof WebsocketOutputSchema.static> {
    if (!this.processors) {
      throw new Error('No processors found')
    }

    const [error, content] = parse(WebsocketInputSchema, message)

    if (error) {
      log.error(error, 'WS Error')

      if (Array.isArray(error)) {
        return {
          error: 'invalid schema',
          name: 'InvalidSchema',
          code: 'invalid-schema',
          errors: error,
        }
      }

      if (error instanceof Error) {
        return { error: error.message, name: error.name, code: 'generic' }
      }

      return { error: 'unknown error', name: 'UnknownError', code: 'unknown-error' }
    }

    const processor = this.processors[content.type]

    if (processor) {
      const response = await processor(content.data, userSession)

      return response
    }

    log.info(content, 'WS Message')
    return { error: 'unknown type', name: 'UnknownType', code: 'unknown-type' }
  }
}
