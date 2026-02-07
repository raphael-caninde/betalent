import { tp } from '@clickmax/api-utils'
import { Uuid } from '@clickmax/models/base'
import { PagesSchema } from '@clickmax/models/editor'
import { Type } from '@sinclair/typebox'
import { AutoSaveUpdateSchema, ModelCssHtmlSchema } from './models.js'

export const PageRoutes = tp(async (scope) => {
  scope.get(
    '/pages',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'listPages',
        response: {
          '2xx': Type.Array(PagesSchema),
        },
      },
    },
    async (req) => await scope.editorServices.page.listPages(req.session.user.id),
  )

  scope.get(
    '/pages/:pageId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'getOrCreatePage',
        params: Type.Object({
          pageId: Uuid,
        }),
        response: {
          '2xx': PagesSchema,
        },
      },
    },
    async (req) =>
      await scope.editorServices.page.getOrCreatePage(
        req.params.pageId,
        req.session.user.id,
        !!req.session.user.template,
      ),
  )

  scope.put(
    '/pages/:pageId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'upsertPage',
        params: Type.Object({
          pageId: Uuid,
        }),
        body: Type.Object({ styleGuideId: Uuid }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },

    async (req) =>
      await scope.editorServices.page.upsertPage(
        req.params.pageId,
        req.body.styleGuideId,
        req.session.user.id,
        !!req.session.user.template,
        req.headers.cookie!,
        req.log,
      ),
  )
  scope.delete(
    '/pages/:pageId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'deletePage',
        params: Type.Object({
          pageId: Uuid,
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },

    async (req) =>
      await scope.editorServices.page.deletePage(req.params.pageId, req.session.user.id),
  )

  scope.post(
    '/pages/:pageId/publish',
    {
      bodyLimit: 1024 * 1024 * 32, // 32MB
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'publishPage',
        params: Type.Object({ pageId: Uuid }),
        body: ModelCssHtmlSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },

    async (req) =>
      await scope.editorServices.page.publish(
        req.params.pageId,
        req.body,
        req.session.user.id,
        !!req.session.user.template,
        req.log,
      ),
  )

  scope.post(
    '/pages/:pageId/duplicate',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'duplicatePage',
        params: Type.Object({
          pageId: Uuid,
        }),
        body: Type.Object({
          templateId: Uuid,
          templateProjectId: Uuid,
          templateNode: Type.Optional(Type.Any()),
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },

    async (req) =>
      await scope.editorServices.page.duplicate(
        req.params.pageId,
        req.body,
        req.session.user.id,
        req.headers.cookie,
      ),
  )

  scope.post(
    '/pages/:pageId/duplicate/internal',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'duplicatePageInternal',
        params: Type.Object({
          pageId: Uuid,
        }),
        body: Type.Object({
          templateId: Uuid,
          affiliateId: Uuid,
          templateProjectId: Uuid,
          templateNode: Type.Any(),
        }),
        response: {
          '2xx': Type.Boolean(),
        },

        deprecated: true,
        description: 'Use duplicatePage',
      },
    },
    async (req) =>
      await scope.editorServices.page.duplicate(req.params.pageId, req.body, req.session.user.id),
  )

  // ================================ AUTO SAVE ================================

  scope.get(
    '/pages/:pageId/auto-save',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'getPageAutoSave',
        params: Type.Object({
          pageId: Uuid,
        }),
        response: {
          '2xx': Type.Unknown(),
        },
      },
    },

    async (req) =>
      await scope.editorServices.page.getModel(
        req.params.pageId,
        req.session.user.id,
        !!req.session.user.template,
      ),
  )

  scope.put(
    '/pages/:pageId/auto-save',
    {
      bodyLimit: 1024 * 1024 * 32, // 32MB
      onRequest: scope.authorize,
      schema: {
        tags: ['Pages'],
        operationId: 'updatePageAutoSave',
        params: Type.Object({
          pageId: Uuid,
        }),
        body: AutoSaveUpdateSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },

    async (req) =>
      await scope.editorServices.page.updateModel(
        req.params.pageId,
        req.body,
        req.session.user.id,
        !!req.session.user.template,
      ),
  )
})
