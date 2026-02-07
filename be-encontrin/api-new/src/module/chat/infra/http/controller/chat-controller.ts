import { DateSchema } from '@shared/core/schema/schemas.js'
import { Type } from '@sinclair/typebox'
import type { ChatService } from '../../../core/service/chat-service.js'
import type { ChatPluginInstance } from '../chat-plugin.js'

export class ChatController {
  constructor(
    scope: ChatPluginInstance,
    private chatService: ChatService,
  ) {
    scope.post(
      '/chats',
      {
        schema: {
          tags: ['chats'],
          body: Type.Object({
            name: Type.String(),
            isGroup: Type.Boolean(),
            userIds: Type.Array(Type.String()),
          }),
          response: {
            201: Type.Object({
              id: Type.String(),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const body = req.body
        const chat = await this.chatService.createChat(body)
        return reply.status(201).send(chat)
      },
    )

    scope.get(
      '/chats/:id',
      {
        schema: {
          tags: ['chats'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            200: Type.Object({
              chatId: Type.String(),
              name: Type.String(),
              image: Type.String(),
              isGroup: Type.Boolean(),
              userId: Type.String(),
              messages: Type.Array(
                Type.Object({
                  messageId: Type.String(),
                  content: Type.Record(Type.String(), Type.String()),
                  messageCreatedAt: DateSchema,
                  senderId: Type.String(),
                  senderFirstName: Type.String(),
                  senderLastName: Type.String(),
                  senderProfilePicture: Type.String(),
                }),
              ),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const { id } = req.params
        const userId = req.session.user.id
        const chat = await this.chatService.getChatById(id, userId!)
        return reply.status(200).send(chat)
      },
    )

    scope.get(
      '/chats',
      {
        schema: {
          tags: ['chats'],
          response: {
            200: Type.Array(
              Type.Object({
                id: Type.String(),
                name: Type.String(),
                image: Type.String(),
                userId: Type.String(),
              }),
            ),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const userId = req.session.user.id
        const chats = await this.chatService.listChatsForUser(userId)
        return reply.status(200).send(chats)
      },
    )

    scope.post(
      '/chats/:id/mark-read',
      {
        schema: {
          tags: ['chats'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            204: Type.Null(),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const userId = req.session.user?.id
        const { id } = req.params as { id: string }
        await this.chatService.markMessagesAsRead(id, userId)
        return reply.status(204).send(null)
      },
    )

    scope.get(
      '/chats/online',
      {
        schema: {
          tags: ['chats'],
          response: {
            200: Type.Array(Type.String()),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        return reply.send([...req.server.onlineUsers.keys()])
      },
    )
  }
}
