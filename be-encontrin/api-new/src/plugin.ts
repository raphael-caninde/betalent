import { writeFile } from 'node:fs/promises'
import fastifyCors from '@fastify/cors'
import fastifyFormbody from '@fastify/formbody'
import fastifyRedis from '@fastify/redis'
import fastifySensible from '@fastify/sensible'
import fastifySwagger from '@fastify/swagger'
import fastifyWebsocket from '@fastify/websocket'
import { FZKitPlugin, createFastifyPlugin } from '@fzkit/base'
import { IdentityAdminPlugin } from '@module/admin/infra/http/identity-plugin.js'
import { ChatPlugin } from '@module/chat/infra/http/chat-plugin.js'
import { EventPlugin } from '@module/event/infra/http/event-plugin.js'
import { IdentityPlugin } from '@module/identity/infra/http/identity-plugin.js'
import { ModerationPlugin } from '@module/moderation/infra/moderation-plugin.js'
import { NotificationPlugin } from '@module/notification/infra/http/notification-plugin.js'
import { S3Plugin } from '@module/s3/infra/http/s3-plugin.js'
import fastifyScalar from '@scalar/fastify-api-reference'
import { DatabasePlugin } from '@shared/database/database-plugin.js'
import { db } from '@shared/database/kysely.js'
import { Env } from '@shared/infra/environment.js'
import { SessionPlugin } from '@shared/infra/http/session-plugin.js'
import {
  type WebsocketInput,
  WebsocketPlugin,
  type WebsocketProcessor,
} from '@shared/infra/http/websocket/plugin.js'
import { storage } from '@shared/infra/storage.js'
import { sendNotification } from '@shared/lib/onesignal.js'
import type { FastifyInstance, FastifyRequest } from 'fastify'
import { PrintRoutesPlugin } from 'print-routes.js'

export interface BackendInstance extends FastifyInstance {}

export class BackendPlugin extends FZKitPlugin<BackendInstance> {
  override encapsulate: boolean | undefined = false
  protected override async plugin(app: BackendInstance): Promise<void> {
    if (Env.ENV === 'development') {
      await app.register(createFastifyPlugin(PrintRoutesPlugin))
      await app.register(fastifySwagger, {
        mode: 'dynamic',
        openapi: {
          openapi: '3.1.0',
          info: {
            title: 'Encontrin API',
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
    await app.register(fastifyFormbody)
    await app.register(fastifySensible, { sharedSchemaId: 'HttpError' })
    await app.register(fastifyCors, {
      origin: (_, cb) => cb(null, true),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      hook: 'onRequest',
    })
    await app.register(fastifyRedis, {
      host: Env.REDIS_HOST,
      port: Env.REDIS_PORT,
      tls: Env.REDIS_TLS ? {} : undefined,
    })
    await app.register(fastifyWebsocket)
    await app.register(createFastifyPlugin(SessionPlugin))
    await app.register(createFastifyPlugin(WebsocketPlugin))
    app.storage = storage
    await app.register(createFastifyPlugin(DatabasePlugin))
    await app.register(createFastifyPlugin(IdentityPlugin))
    await app.register(createFastifyPlugin(IdentityAdminPlugin), { prefix: '/admin' })
    await app.register(createFastifyPlugin(NotificationPlugin))
    await app.register(createFastifyPlugin(EventPlugin))
    await app.register(createFastifyPlugin(ChatPlugin))
    await app.register(createFastifyPlugin(S3Plugin))
    await app.register(createFastifyPlugin(ModerationPlugin))

    app.wsAddProcessor(
      'chat',
      async (
        wp: WebsocketProcessor,
        message: WebsocketInput['chat'],
        sender: NonNullable<FastifyRequest['session']['user']>,
      ) => {
        const blockerUserIds = await db
          .selectFrom('blockedUsers')
          .select('blockerId')
          .where('blockedId', '=', sender.id)
          .execute()
          .then((blocks) => blocks.map((b) => b.blockerId))
        const usersQuery = db
          .selectFrom('chatUsers')
          .innerJoin('users', 'users.id', 'chatUsers.userId')
          .where('chatUsers.chatId', '=', message.chatId)
          .where('chatUsers.userId', '!=', sender.id)
          .where('users.deletedAt', 'is', null)
        const usersResult = await usersQuery
          .select(['chatUsers.userId as id', 'users.oneSignalId'])
          .execute()
        const users = usersResult.filter((user) => !blockerUserIds.includes(user.id))

        const msg = await db
          .insertInto('chatMessages')
          .values({
            chatId: message.chatId,
            senderId: sender.id,
            content: message.content,
          })
          .returning('id')
          .executeTakeFirstOrThrow()

        const currentUser = await db
          .selectFrom('users')
          .where('users.id', '=', sender.id)
          .where('users.deletedAt', 'is', null)
          .select(['users.firstName', 'users.lastName'])
          .executeTakeFirstOrThrow()

        const oneSignalIds = users
          .map(({ oneSignalId }) => oneSignalId)
          .filter(Boolean) as Array<string>

        if (oneSignalIds.length) {
          await sendNotification(
            `${currentUser.firstName} ${currentUser.lastName} enviou uma mensagem`,
            'Veja a mensagem que você recebeu.',
            oneSignalIds,
            {
              type: 'CHAT_MESSAGE',
              extra: {
                chatId: message.chatId,
                messageId: msg.id,
              },
            },
          )
        }

        await db
          .insertInto('notifications')
          .values(
            users.map((user) => ({
              userId: user.id,
              type: 'CHAT_MESSAGE',
              title: `${currentUser.firstName} ${currentUser.lastName} enviou uma mensagem`,
              subtitle: 'Veja a mensagem que você recebeu.',
              extra: {
                chatId: message.chatId,
                messageId: msg.id,
              },
            })),
          )
          .execute()

        for (const user of users) {
          const targetWs = wp.clients.get(user.id)

          if (targetWs) {
            targetWs.send(
              JSON.stringify({
                type: 'chat',
                data: {
                  chatId: message.chatId,
                  content:
                    message.content.type === 'image'
                      ? {
                          ...message.content,
                          value: storage.chat.getSignedUrl(message.content.value!),
                        }
                      : message.content,
                  messageId: msg.id,
                  senderId: sender.id,
                },
              }),
            )
          }
        }

        return {
          type: 'chat-ack',
          data: {
            chatId: message.chatId,
            messageId: msg.id,
            localMessageId: message.localMessageId,
          },
        }
      },
    )
  }
}
