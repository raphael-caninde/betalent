import { Type } from '@sinclair/typebox'
import type { S3PluginInstance } from '../s3-plugin.js'

const CreateSignedUrlSchema = {
  tags: ['s3'],
  body: Type.Object({
    mimetype: Type.String(),
    chatId: Type.String(),
  }),
  response: {
    200: Type.Object({
      url: Type.String(),
      newSignedUrl: Type.String(),
    }),
  },
}

export class S3ChatController {
  constructor(scope: S3PluginInstance) {
    scope.post(
      '/s3/chat',
      { schema: CreateSignedUrlSchema, authentication: true },
      async (req, reply) => {
        const { mimetype, chatId } = req.body
        const filename = `${req.session.user.id}_${chatId}_${Date.now()}`
        const url = scope.storage.chat.generateSignedUrl({
          filename,
          mimetype,
        })
        const newSignedUrl = scope.storage.chat.getSignedUrl(url)
        return reply.send({ url, newSignedUrl })
      },
    )
  }
}
