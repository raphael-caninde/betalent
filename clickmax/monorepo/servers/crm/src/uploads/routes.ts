import { randomUUID } from 'node:crypto'
import { tp } from '@clickmax/api-utils'
import type { HeadObjectCommandOutput } from '@clickmax/storage'
import { Type } from '@sinclair/typebox'

export const UploadRoutes = tp(async (scope) => {
  scope.delete(
    '/uploads/:filename',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Upload'],
        operationId: 'deleteCrmUploads',
        params: Type.Object({ filename: Type.String() }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.s3.projects.delete([req.session.user.id, 'crm', 'uploads', req.params.filename])
      return true
    },
  )

  scope.get(
    '/uploads',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Upload'],
        operationId: 'generateCrmUploadUrl',
        querystring: Type.Object({ mimetype: Type.String() }),
        response: {
          '2xx': Type.Object({
            url: Type.String(),
            urlToUpload: Type.String(),
          }),
        },
      },
    },
    async function (req) {
      let filename: string[]
      let exists: HeadObjectCommandOutput | undefined

      do {
        filename = [req.session.user.id, 'crm', 'uploads', randomUUID()]
        exists = await this.s3.projects.head(filename)
      } while (exists)

      return {
        url: this.s3.projects.getUrl(filename),
        urlToUpload: await this.s3.projects.getSignedUploadUrl(filename, req.query.mimetype),
      }
    },
  )
})
