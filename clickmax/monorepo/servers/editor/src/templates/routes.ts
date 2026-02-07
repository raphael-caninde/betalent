import { tp } from '@clickmax/api-utils'
import { Nullable, PaginateInputSchema, PaginateOutputSchema } from '@clickmax/models/base'
import { BlockTemplatesSchema } from '@clickmax/models/editor'
import { httpErrors } from '@fastify/sensible'
import { type Static, Type } from '@sinclair/typebox'

export type ListTemplatesSchema = Static<typeof ListTemplatesSchema>
export const ListTemplatesSchema = PaginateInputSchema({})

export type UpdateTemplateSchema = Static<typeof UpdateTemplateSchema>
export const UpdateTemplateSchema = Type.Object({
  pageId: Type.String(),
  projectId: Type.String(),
  name: Type.String(),
  category: Type.String(),
  thumbnail: Type.String(),
  isActive: Type.Boolean(),
})

export const BlockTemplateRoutes = tp(async (scope) => {
  scope.get(
    '/block-templates',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Templates'],
        operationId: 'listBlockTemplates',
        querystring: ListTemplatesSchema,
        response: {
          '2xx': PaginateOutputSchema(
            Type.Composite([
              Type.Pick(BlockTemplatesSchema, ['id', 'name', 'category', 'thumbnail']),
              Type.Object({ css: Nullable(Type.String()), html: Nullable(Type.String()) }),
            ]),
          ),
        },
      },
    },
    async (req) => {
      return await scope.editorServices.template.listTemplates(req.query)
    },
  )

  scope.put(
    '/block-templates',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Templates'],
        operationId: 'updateBlockTemplate',
        body: UpdateTemplateSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async (req) => {
      if (!req.session.user.template) {
        throw httpErrors.unauthorized()
      }

      return await scope.editorServices.template.updateTemplate(req.body)
    },
  )
})
