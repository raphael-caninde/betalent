import { randomUUID } from 'node:crypto'
import type { FileMetadata } from '@letta-ai/letta-client/api/index.js'
import { IdSchema } from '@shared/database/utils.js'
import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { WebsocketFastifyPlugin } from '@shared/http/websocket/plugin.js'
import { RagBuilder } from '@shared/infra/ai/index.js'
import { LettaAI } from '@shared/infra/letta/index.js'
import { catchError } from '@shared/lib/catch-errors.js'
import { Env } from '@shared/lib/environment.js'
import { extractFields } from '@shared/lib/extract-fields.js'
import { htmlToMdFile } from '@shared/lib/html-to-md.js'
import { removeTempFile, saveFileTemp } from '@shared/lib/save-file-temp.js'
import type { FastifyInstance } from 'fastify'
import { AIDao } from './dao/ai-dao.js'
import {
  ChatNotFound,
  DataSourceNotFoundError,
  SaveChatError,
  SourceCreationError,
  StartChatError,
  TitleCreateError,
} from './exceptions.js'
import {
  allChatsResponseSchema,
  chatMessagesSchema,
  insertAgentContextByUrlSchema,
  insertAgentContextResponseSchema,
  insertAgentContextSchema,
  sendMessageResponseSchema,
  sendMessageSchema,
} from './schemas.js'
import { AIService } from './services/ai-service.js'
import { LettaAIService } from './services/letta-ai-service.js'

export interface AIFastifyInstance extends FastifyInstance {}

export class AIFastifyPlugin extends FastifyPlugin<AIFastifyInstance> {
  override dependencies = [WebsocketFastifyPlugin.name]

  protected override async plugin(scope: AIFastifyInstance) {
    const aiDao = new AIDao(scope.db)
    const aiService = new AIService(aiDao)

    const lettaIa = new LettaAI(Env.LETTA_BASE_URL)
    const lettaService = new LettaAIService(aiDao, lettaIa)

    lettaService.initialize()

    scope.post(
      '/chat',
      {
        schema: {
          tags: ['ai'],
          body: sendMessageSchema,
          response: {
            200: sendMessageResponseSchema,
          },
        },
        authentication: true,
      },
      async ({ body, session }, reply) => {
        const chatId = body.chatId || randomUUID()
        const userId = session.user.id
        const organizationId = session.organizations?.[0]?.id

        const [error, chatInfo] = await catchError(aiService.getChatById(chatId), [ChatNotFound])

        if (!error && chatInfo.userId !== userId) {
          return reply.badRequest('invalid-chat-owner')
        }

        if (!organizationId) {
          return reply.badRequest('no-organization-selected')
        }

        const rag = await new RagBuilder(scope.db, scope.log)
          .setModel({ model: 'gpt-4o-mini-2024-07-18', apiKey: Env.OPENAI_API_KEY })
          .setType('enterprise')
          .build()

        const response = await rag.processInput({
          input: body.message,
          organizationId,
          userId,
          chatId,
        })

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
      '/chat',
      {
        schema: {
          tags: ['ai'],
          response: {
            200: allChatsResponseSchema,
          },
        },
        authentication: true,
        paginate: true,
      },
      async (req, reply) => {
        const { id: userId } = req.session.user

        const allChats = await aiService.getChatsByUserId(userId, req.paginate)

        return reply.paginate(allChats)
      },
    )

    scope.get(
      '/chat/:id/messages',
      {
        schema: {
          tags: ['ai'],
          params: IdSchema,
          response: {
            200: chatMessagesSchema,
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const { id: chatId } = req.params
        const { id: userId } = req.session.user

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
      '/letta/chat',
      {
        schema: {
          tags: ['ai'],
          body: sendMessageSchema,
          response: {
            200: sendMessageResponseSchema,
          },
        },
        authentication: true,
      },
      async ({ body, session }, reply) => {
        const chatId = body.chatId || randomUUID()
        const userId = session.user.id
        const question = body.message
        const organizationId = session.organizations?.[0]?.id

        const [errorChat, chatInfo] = await catchError(aiService.getChatById(chatId), [
          ChatNotFound,
        ])

        if (!errorChat && chatInfo.userId !== userId) {
          return reply.badRequest('invalid-chat-owner')
        }

        if (!organizationId) {
          return reply.badRequest('no-organization-selected')
        }

        const [errorChatLetta, chatLetta] = await catchError(
          lettaService.handleChat({
            chatId,
            userId,
            question,
            organizationId,
            isNewChat: !chatInfo,
          }),
          [StartChatError, SaveChatError, TitleCreateError],
        )

        if (errorChatLetta) {
          return reply.badRequest(errorChatLetta?.message || 'chat-processing-failed')
        }

        const assistantMessages = chatLetta.messages.filter((msg) => msg.role === 'assistant')
        const userMessages = chatLetta.messages.filter((msg) => msg.role === 'user')
        const assistant = assistantMessages[0]
        const questionMessages = userMessages[0]

        return reply.send({
          type: 'chat',
          data: {
            questionId: questionMessages?.id!,
            answer: {
              id: assistant?.id!,
              message: assistant?.content
                ? JSON.parse(JSON.stringify(assistant.content)).replace(/\\+n/gm, '\n')
                : null,
              createdAt: assistant?.createdAt.toISOString()!,
            },
            chatId,
          },
        })
      },
    )

    scope.post(
      '/letta/sources/file',
      {
        schema: {
          tags: ['ai'],
          consumes: ['multipart/form-data'],
          body: insertAgentContextSchema,
          response: {
            200: insertAgentContextResponseSchema,
          },
        },

        attachValidation: true,
        authentication: true,
      },
      async (req, reply) => {
        const { session } = req
        const userId = session.user.id
        const organizationId = session.organizations?.[0]?.id

        const data = await req.file()
        if (!data) {
          return reply.badRequest('file-required')
        }

        const fields = data.fields ?? {}

        const { name, description, sourceId, visibility } = extractFields(fields, [
          'name',
          'description',
          'sourceId',
          'visibility',
        ])

        let dataSource = null

        if (sourceId) {
          const [dataSourceNotFound, findDataSource] = await catchError(
            lettaService.getDataSourceById(sourceId!),
            [DataSourceNotFoundError],
          )

          if (dataSourceNotFound) {
            return reply.badRequest('data-source-id-invalid')
          }
          dataSource = findDataSource
        }

        if (!dataSource) {
          if (!name) {
            return reply.badRequest('data-source-name-required')
          }

          const validVisibilities = ['private', 'public']

          if (!validVisibilities.includes(visibility!)) {
            return reply.badRequest('invalid-visibility-type')
          }

          const [errorDataSource, createdDataSource] = await catchError(
            lettaService.createSource({
              name,
              description: description ?? 'Default description',
              organizationId: organizationId ?? '',
              visibility: visibility ?? 'private',
              userId,
            }),
            [SourceCreationError],
          )

          if (errorDataSource || !createdDataSource) {
            return reply.badRequest('data-source-creation-failed')
          }

          dataSource = createdDataSource
        }

        const filePath = await saveFileTemp(data.file, data.filename)

        const [errorAddFile] = await catchError(
          lettaIa.addFileToSource({
            sourceId: dataSource.lettaDataSourceId,
            file: filePath,
          }),
        )

        if (errorAddFile) {
          await removeTempFile(filePath)
          return reply.badRequest('file-upload-failed')
        }

        await removeTempFile(filePath)

        const listFiles = await lettaIa.listSourceFiles(dataSource.lettaDataSourceId)

        return reply.send({
          dataSource: {
            ...dataSource,
            visibility: dataSource.visibility as 'public' | 'private',
            createdAt: dataSource.createdAt.toISOString(),
            updatedAt: dataSource.updatedAt.toISOString(),
            organizationId: dataSource.organizationId ?? '',
          },
          files: listFiles.map((f: FileMetadata) => ({
            id: f.id ?? '',
            sourceId: f.sourceId,
            fileName: f.fileName ?? '',
            filePath: f.filePath ?? '',
            fileType: f.fileType ?? '',
            fileSize: f.fileSize ?? 0,
            fileCreationDate: f.fileCreationDate ? new Date(f.fileCreationDate).toISOString() : '',
            fileLastModifiedDate: f.fileLastModifiedDate
              ? new Date(f.fileLastModifiedDate).toISOString()
              : '',
            createdAt: f.createdAt ? new Date(f.createdAt).toISOString() : '',
            updatedAt: f.updatedAt ? new Date(f.updatedAt).toISOString() : '',
          })),
        })
      },
    )

    scope.post(
      '/letta/sources/url',
      {
        schema: {
          tags: ['ai'],
          body: insertAgentContextByUrlSchema,
          response: {
            200: insertAgentContextResponseSchema,
          },
        },

        authentication: true,
      },
      async ({ body, session }, reply) => {
        const userId = session.user.id
        const organizationId = session.organizations?.[0]?.id

        const { url, name, description, sourceId, visibility } = body

        let dataSource = null

        if (sourceId) {
          const [dataSourceNotFound, findDataSource] = await catchError(
            lettaService.getDataSourceById(sourceId!),
            [DataSourceNotFoundError],
          )

          if (dataSourceNotFound) {
            return reply.badRequest('data-source-id-invalid')
          }
          dataSource = findDataSource
        }

        if (!dataSource) {
          if (!name) {
            return reply.badRequest('data-source-name-required')
          }

          const [errorDataSource, createdDataSource] = await catchError(
            lettaService.createSource({
              name,
              description: description ?? 'Default description',
              organizationId: organizationId ?? '',
              visibility: visibility ?? 'private',
              userId,
            }),
            [SourceCreationError],
          )

          if (errorDataSource || !createdDataSource) {
            return reply.badRequest('data-source-creation-failed')
          }

          dataSource = createdDataSource
        }

        const [errorHtmlToMd, filePath] = await catchError(htmlToMdFile(url))

        if (errorHtmlToMd || !filePath) {
          return reply.badRequest('url-conversion-failed')
        }

        const [errorAddFile] = await catchError(
          lettaIa.addFileToSource({
            sourceId: dataSource.lettaDataSourceId,
            file: filePath,
          }),
        )

        if (errorAddFile) {
          await removeTempFile(filePath)
          return reply.badRequest('file-upload-failed')
        }

        await removeTempFile(filePath)

        const listFiles = await lettaIa.listSourceFiles(dataSource.lettaDataSourceId)

        return reply.send({
          dataSource: {
            ...dataSource,
            visibility: dataSource.visibility as 'public' | 'private',
            createdAt: dataSource.createdAt.toISOString(),
            updatedAt: dataSource.updatedAt.toISOString(),
            organizationId: dataSource.organizationId ?? '',
          },
          files: listFiles.map((f: FileMetadata) => ({
            id: f.id ?? '',
            sourceId: f.sourceId,
            fileName: f.fileName ?? '',
            filePath: f.filePath ?? '',
            fileType: f.fileType ?? '',
            fileSize: f.fileSize ?? 0,
            fileCreationDate: f.fileCreationDate ? new Date(f.fileCreationDate).toISOString() : '',
            fileLastModifiedDate: f.fileLastModifiedDate
              ? new Date(f.fileLastModifiedDate).toISOString()
              : '',
            createdAt: f.createdAt ? new Date(f.createdAt).toISOString() : '',
            updatedAt: f.updatedAt ? new Date(f.updatedAt).toISOString() : '',
          })),
        })
      },
    )
  }
}
