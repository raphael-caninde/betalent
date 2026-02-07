import { FZKitPlugin } from '@fzkit/base'
import { parse, serialize } from '@shared/lib/typebox-utils.js'
import { Type } from '@sinclair/typebox'
import type { FastifyBaseLogger, FastifyInstance, FastifyRequest } from 'fastify'
import type { RawData, WebSocket } from 'ws'
import { WebsocketInputSchema, WebsocketOutputSchema } from './schemas.js'

export type WebsocketInput = { [T in typeof WebsocketInputSchema.static as T['type']]: T['data'] }

interface IWebsocketPlugin {
  wsAddProcessor: <T extends keyof WebsocketInput>(
    type: T,
    processor: (
      plugin: WebsocketProcessor,
      data: WebsocketInput[T],
      userSession: NonNullable<FastifyRequest['session']['user']>,
    ) => Promise<typeof WebsocketOutputSchema.static | undefined>,
  ) => void
  onlineUsers: Map<string, WebSocket>
}

declare module 'fastify' {
  interface FastifyInstance extends IWebsocketPlugin {}
}

export interface WebsocketInstance extends FastifyInstance {}

export class WebsocketPlugin extends FZKitPlugin<WebsocketInstance> {
  override dependencies = ['@fastify/websocket']
  override encapsulate = false

  protected override async plugin(scope: WebsocketInstance) {
    const wsProcessor = new WebsocketProcessor()

    scope.decorate('wsAddProcessor', wsProcessor.addProcessor.bind(wsProcessor))
    scope.decorate('onlineUsers', wsProcessor.clients)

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
        const userId = req.session.user.id
        wsProcessor.clients.set(userId, socket)

        socket.on('message', async (message) => {
          try {
            const response = await wsProcessor.processMessage(message, req.session.user!, scope.log)
            const [error, data] = serialize(WebsocketOutputSchema, response)

            if (error) {
              scope.log.error(error, 'WS Error')
              socket.send(JSON.stringify(error))
              return
            }

            socket.send(data)
          } catch (error) {
            scope.log.error(error, 'WS Error')
            socket.send(JSON.stringify(error))
          }
        })

        socket.on('close', () => {
          wsProcessor.clients.delete(userId)
        })

        socket.on('error', async (error) => {
          scope.log.error(error, 'WS Error')
        })
      },
    )
  }
}

export class WebsocketProcessor {
  private processors!: Record<
    keyof WebsocketInput,
    (
      plugin: WebsocketProcessor,
      data: WebsocketInput[keyof WebsocketInput],
      userSession: NonNullable<FastifyRequest['session']['user']>,
    ) => Promise<typeof WebsocketOutputSchema.static | undefined>
  >
  public clients: Map<string, WebSocket> = new Map()

  addProcessor: IWebsocketPlugin['wsAddProcessor'] = (type, processor) => {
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
      const result = await processor(this, content.data, userSession)

      return result ?? { error: 'no response', name: 'NoResponse', code: 'no-response' }
    }

    log.info(content, 'WS Message')
    return { error: 'unknown type', name: 'UnknownType', code: 'unknown-type' }
  }
}
