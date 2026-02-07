import { tp } from '@clickmax/api-utils'
import { Uuid } from '@clickmax/models/base'
import { StyleGuidesSchema } from '@clickmax/models/editor'
import { type Static, Type } from '@sinclair/typebox'
import { StyleGuidesWithPagesSchema } from './models.js'

export type UpsertStyleGuideSchema = Static<typeof UpsertStyleGuideSchema>
export const UpsertStyleGuideSchema = Type.Object({
  css: Type.String(),
  name: Type.String(),
  configs: Type.Unknown(),
})

export const StyleGuideRoutes = tp(async (scope) => {
  scope.get(
    '/style-guides',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Style Guide'],
        operationId: 'listStyleGuides',
        response: {
          '2xx': Type.Array(StyleGuidesWithPagesSchema),
        },
      },
    },
    async (req) => {
      return await scope.editorServices.styleGuide.listStyleGuides(req.session.user.id)
    },
  )
  scope.get(
    '/style-guides/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Style Guide'],
        operationId: 'getStyleGuideById',
        params: Type.Object({
          id: Uuid,
        }),
        response: {
          '2xx': StyleGuidesSchema,
        },
      },
    },
    async (req) => {
      return await scope.editorServices.styleGuide.getStyleGuideById(
        req.params.id,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/style-guides',
    {
      bodyLimit: 1024 * 1024 * 32, // 32MB
      onRequest: scope.authorize,
      schema: {
        tags: ['Style Guide'],
        operationId: 'createStyleGuide',
        body: UpsertStyleGuideSchema,
        response: {
          '2xx': Type.Object({ id: Uuid }),
        },
      },
    },
    async (req) => {
      return await scope.editorServices.styleGuide.createStyleGuide(req.body, req.session.user.id)
    },
  )

  scope.put(
    '/style-guides/:id',
    {
      bodyLimit: 1024 * 1024 * 32, // 32MB
      onRequest: scope.authorize,
      schema: {
        tags: ['Style Guide'],
        operationId: 'updateStyleGuide',
        params: Type.Object({
          id: Uuid,
        }),
        body: UpsertStyleGuideSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async (req) => {
      return await scope.editorServices.styleGuide.updateStyleGuide(
        req.body,
        req.params.id,
        req.session.user.id,
      )
    },
  )

  scope.delete(
    '/style-guides/:id',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Style Guide'],
        operationId: 'deleteStyleGuide',
        params: Type.Object({
          id: Uuid,
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async (req) => {
      return await scope.editorServices.styleGuide.deleteStyleGuide(
        req.params.id,
        req.session.user.id,
      )
    },
  )
})
