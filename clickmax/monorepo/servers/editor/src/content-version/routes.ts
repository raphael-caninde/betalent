import { tp } from '@clickmax/api-utils'
import { DateSchema, Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const ContentVersionsRoutes = tp(async (scope) => {
  scope.get(
    '/content-versions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Content Versions'],
        operationId: 'listContentVersions',
        querystring: Type.Object({
          pageId: Uuid,
        }),
        response: {
          '2xx': Type.Array(
            Type.Object({
              id: Uuid,
              createdAt: DateSchema,
              model: Type.Unknown(),
              contentId: Uuid,
            }),
          ),
        },
      },
    },
    async (req) => await scope.editorServices.versions.listVersions(req.query.pageId),
  )

  scope.get(
    '/content-versions/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Content Versions'],
        operationId: 'getContentVersion',
        params: Type.Object({
          id: Uuid,
        }),
        response: {
          '2xx': Type.Object({
            id: Uuid,
            createdAt: DateSchema,
            model: Type.Unknown(),
            contentId: Uuid,
          }),
        },
      },
    },
    async (req) => await scope.editorServices.versions.getVersion(req.params.id),
  )

  scope.put(
    '/content-versions/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Content Versions'],
        operationId: 'changeContentVersion',
        params: Type.Object({
          id: Uuid,
        }),
        body: Type.Object({
          pageId: Uuid,
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async (req) =>
      await scope.editorServices.versions.changeContentVersion(req.params.id, req.body.pageId),
  )

  scope.delete(
    '/content-versions/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Content Versions'],
        operationId: 'deleteContentVersion',
        params: Type.Object({
          id: Uuid,
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async (req) => await scope.editorServices.versions.deleteVersion(req.params.id),
  )
})
