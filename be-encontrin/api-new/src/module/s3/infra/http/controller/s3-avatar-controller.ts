import { Type } from '@sinclair/typebox'
import type { S3PluginInstance } from '../s3-plugin.js'

const CreateSignedUrlSchema = {
  tags: ['s3'],
  body: Type.Object({
    mimetype: Type.String(),
  }),
  response: {
    200: Type.Object({
      url: Type.String(),
      newSignedUrl: Type.String(),
    }),
  },
}

export class S3AvatarController {
  constructor(scope: S3PluginInstance) {
    scope.post(
      '/s3/avatar',
      { schema: CreateSignedUrlSchema, authentication: true },
      async (req, reply) => {
        const { mimetype } = req.body
        const url = scope.storage.user.generateSignedUrl({
          filename: req.session.user.id,
          mimetype,
        })
        const newSignedUrl = scope.storage.user.getSignedUrl(url)
        return reply.send({ url, newSignedUrl })
      },
    )
  }
}
