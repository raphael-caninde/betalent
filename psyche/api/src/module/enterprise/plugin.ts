import { randomUUID } from 'node:crypto'
import { db } from '@shared/database/kysely.js'
import { IdSchema } from '@shared/database/utils.js'
import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { WebsocketFastifyPlugin } from '@shared/http/websocket/plugin.js'
import { RagBuilder } from '@shared/infra/ai/index.js'
import { catchError } from '@shared/lib/catch-errors.js'
import { Env } from '@shared/lib/environment.js'
import { Type } from '@sinclair/typebox'
import type { FastifyInstance } from 'fastify'
import { AIDao } from './dao/ai-dao.js'
import { ChatNotFound } from './exceptions.js'
import {
  allChatsResponseSchema,
  chatMessagesSchema,
  insertAiContextSchema,
  sendMessageResponseSchema,
  sendMessageSchema,
} from './schemas.js'
import { AIService } from './services/ai-service.js'

export interface EnterpriseFastifyInstance extends FastifyInstance {}

export class EnterpriseFastifyPlugin extends FastifyPlugin<EnterpriseFastifyInstance> {
  override dependencies = [WebsocketFastifyPlugin.name]
  protected override async plugin(scope: EnterpriseFastifyInstance) {
    const aiDao = new AIDao(db)
    const aiService = new AIService(aiDao)
    scope.post(
      '/ai/chat',
      {
        schema: {
          tags: ['ai'],
          body: sendMessageSchema,
          response: {
            200: sendMessageResponseSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [{ action: 'create', subject: 'enterprise' }],
        },
      },
      async ({ body, session }, reply) => {
        const chatId = body.chatId || randomUUID()
        const userId = session.user.id

        const [error, chatInfo] = await catchError(aiService.getChatById(chatId), [ChatNotFound])

        if (!error && chatInfo.userId !== userId) {
          return reply.badRequest('invalid-chat-owner')
        }

        const rag = await new RagBuilder(scope.db, scope.log)
          .setModel({ model: 'gpt-4o-mini-2024-07-18', apiKey: Env.OPENAI_ENTERPRISE_API_KEY })
          .setType('enterprise')
          .build()

        const response = await rag.processInput({ input: body.message, userId, chatId })

        if (!response.content) {
          return reply.badRequest('no-ai-response')
        }

        return reply.send({
          type: 'chat',
          data: {
            questionId: response.userEntry.id,
            answer: {
              id: response.id,
              message: JSON.parse(JSON.stringify(response.content)).replace(/\\+n/gm, '\n'),
              createdAt: response.timestamp.toISOString(),
            },
            chatId,
          },
        })
      },
    )

    scope.get(
      '/ai/chat',
      {
        schema: {
          tags: ['ai'],
          response: {
            200: allChatsResponseSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [{ action: 'read', subject: 'enterprise' }],
        },
        paginate: true,
      },
      async (req, reply) => {
        const { id: userId } = req.session.user
        const permissions = req.session.permissions

        const hasPermission = permissions?.some((permission) => permission.subject === 'enterprise')

        if (!hasPermission) {
          return reply.unauthorized('invalid-permission')
        }

        const allChats = await aiService.getChatsByUserId(userId, req.paginate)

        return reply.paginate(allChats)
      },
    )

    scope.get(
      '/ai/chat/:id/messages',
      {
        schema: {
          tags: ['ai'],
          params: IdSchema,
          response: {
            200: chatMessagesSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [{ action: 'read', subject: 'enterprise' }],
        },
      },
      async (req, reply) => {
        const { id: chatId } = req.params
        const { id: userId } = req.session.user
        const permissions = req.session.permissions

        const hasPermission = permissions?.some((permission) => permission.subject === 'enterprise')

        if (!hasPermission) {
          return reply.unauthorized('invalid-permission')
        }

        const [error, chatInfo] = await catchError(aiService.getChatById(chatId), [ChatNotFound])

        if (error) {
          return reply.notFound('chat-not-found')
        }

        if (chatInfo.userId !== userId) {
          return reply.badRequest('invalid-chat-owner')
        }

        const allMessages = await aiService.getMessagesByChatId(chatId, userId)
        return reply.send(allMessages)
      },
    )

    scope.post(
      '/ai/context',
      {
        schema: {
          tags: ['ai'],
          body: insertAiContextSchema,
          response: {
            200: Type.Object({
              success: Type.Boolean(),
            }),
          },
        },
        authentication: 'internal',
      },
      async (req, reply) => {
        const { content, context } = req.body
        const errors = []

        const rag = await new RagBuilder(db, scope.log)
          .setModel({ model: 'gpt-4o-mini-2024-07-18', apiKey: Env.OPENAI_ENTERPRISE_API_KEY })
          .setType('enterprise')
          .build()

        for await (const text of content) {
          try {
            await rag.addTextContext({
              text,
              chunkSize: 500,
              chunkOverlap: 50,
              metadata: { customContext: context, customCreatedAt: new Date().toISOString() },
            })
          } catch (err) {
            errors.push(err)
          }
        }

        if (errors.length) {
          scope.log.error({ errors }, 'Error inserting context')
          return reply.badRequest('insert-context-error')
        }

        return reply.send({ success: true })
      },
    )
  }
}
