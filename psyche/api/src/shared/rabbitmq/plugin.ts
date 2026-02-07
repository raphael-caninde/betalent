import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { Env } from '@shared/lib/environment.js'
import type { FastifyInstance } from 'fastify'
import fastifyRabbit from 'fastify-rabbitmq'
import { type IRabbitMQService, RabbitMQService } from './rabbitmq-service.js'

declare module 'fastify' {
  interface FastifyInstance {
    rabbitMQService: IRabbitMQService
  }
}

export class RabbitMQFastifyPlugin extends FastifyPlugin<FastifyInstance> {
  override encapsulate = false

  protected async plugin(app: FastifyInstance) {
    await app.register(fastifyRabbit.default, {
      connection: Env.RABBITMQ_URL!,
    })

    const rabbitmqService = new RabbitMQService(app)

    app.decorate('rabbitMQService', rabbitmqService)
  }
}
