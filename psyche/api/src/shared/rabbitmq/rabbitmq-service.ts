import { parse, serialize } from '@shared/lib/typebox-utils.js'
import type { FastifyInstance } from 'fastify'
import { type RabbitmqSchemaTypes, RabbitmqSchemas } from './schemas.js'

export interface IRabbitMQService {
  publish<T extends keyof RabbitmqSchemaTypes>(
    queue: string,
    routingKey: T,
    exchange: string,
    content: RabbitmqSchemaTypes[T],
  ): Promise<void>
  consume(
    queue: string,
    exchange: string,
    routingKeys: string[],
    onMessage: (msg: unknown) => void,
  ): Promise<void>
}

export class RabbitMQService implements IRabbitMQService {
  private app: FastifyInstance

  constructor(app: FastifyInstance) {
    this.app = app
  }

  async publish<T extends keyof RabbitmqSchemaTypes>(
    queue: string,
    routingKey: T,
    exchange: string,
    content: RabbitmqSchemaTypes[T],
  ): Promise<void> {
    const [error, parsedContent] = parse(
      RabbitmqSchemas[routingKey],
      Buffer.from(JSON.stringify(content)),
    )

    if (error) {
      this.app.log.error(error, 'RabbitMQ Error')

      if (Array.isArray(error)) {
        throw new Error(
          `Validation failed for routing key "${routingKey}": ${JSON.stringify(error)}`,
        )
      }

      if (error instanceof Error) {
        throw error
      }

      throw new Error('Unknown error occurred during validation.')
    }

    try {
      const publisher = await this.app.rabbitmq.createPublisher({
        exchanges: [{ exchange, durable: true, type: 'topic' }],
        queues: [{ queue, durable: true }],
        maxAttempts: 2,
        confirm: true,
      })

      await publisher.send({ routingKey, exchange, durable: true }, parsedContent)
    } catch (error) {
      this.app.log.info(`Failed to publish message to "${routingKey}": ${error}`)
    }
  }

  async consume(
    queue: string,
    exchange: string,
    routingKeys: string[],
    onMessage: (msg: unknown) => void,
  ) {
    try {
      const bindings = routingKeys.map((routingKey) => ({
        exchange,
        queue,
        routingKey,
      }))

      const sub = await this.app.rabbitmq.createConsumer(
        {
          exchanges: [{ exchange, type: 'topic', durable: true }],
          queue,
          queueBindings: bindings,
          queueOptions: { queue, durable: true },
          qos: { prefetchCount: 5 },
        },
        async (message) => {
          if (message) {
            try {
              const schema = RabbitmqSchemas[message.routingKey as keyof RabbitmqSchemaTypes]
              if (!schema) {
                this.app.log.error('No schema found for routingKey:', message.routingKey)
                return
              }

              const [error, data] = serialize(schema, message.body)
              if (error) {
                this.app.log.error('Validation failed:', error)
                return
              }

              onMessage(data)
            } catch (err) {
              this.app.log.error(err, 'Error processing message')
            }
          }
        },
      )

      sub.on('error', (err) => {
        this.app.log.info(`consumer error, ${err}`)
      })
    } catch (error) {
      this.app.log.info(`Failed to consume message to "${queue}": ${error}`)
    }
  }
}
