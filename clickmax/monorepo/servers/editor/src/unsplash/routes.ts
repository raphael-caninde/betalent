import { tp } from '@clickmax/api-utils'
import { GetPhotosQuerySchema, GetPhotosResultSchema } from './models.js'

export const UnsplashRoutes = tp(async (scope) => {
  scope.get(
    '/unsplash',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Unsplash'],
        operationId: 'searchUnsplashImages',
        querystring: GetPhotosQuerySchema,
        response: {
          '2xx': GetPhotosResultSchema,
        },
      },
    },
    async (req) => {
      return scope.editorServices.unsplash.getPhotos(req.query, req.log)
    },
  )
})
