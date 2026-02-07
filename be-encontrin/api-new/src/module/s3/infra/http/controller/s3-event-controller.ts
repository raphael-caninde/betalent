import { Type } from '@sinclair/typebox'
import type { S3PluginInstance } from '../s3-plugin.js'

const CreateSignedUrlSchema = {
  tags: ['s3'],
  body: Type.Object({
    mimetype: Type.String(),
    filename: Type.String(),
  }),
  response: {
    200: Type.Object({
      url: Type.String(),
      newSignedUrl: Type.String(),
    }),
  },
}

export class S3EventController {
  constructor(scope: S3PluginInstance) {
    scope.post(
      '/s3/event',
      { schema: CreateSignedUrlSchema, authentication: 'admin' },
      async (req, reply) => {
        const { mimetype, filename } = req.body
        const url = scope.storage.event.generateSignedUrl({
          filename: `${filename}_${Date.now()}`,
          mimetype,
        })
        const newSignedUrl = scope.storage.event.getSignedUrl(url)
        return reply.send({ url, newSignedUrl })
      },
    )
  }
}
