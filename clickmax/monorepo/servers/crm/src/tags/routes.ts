import { tp } from '@clickmax/api-utils'
import { PaginateOutputSchema, Uuid } from '@clickmax/models/base'
import { TagsSchema } from '@clickmax/models/crm'
import { Type } from '@sinclair/typebox'
import { CreateTagsSchema, ListTagsByFilterSchema, UpdateTagsSchema } from './models.js'

export const TagsRoutes = tp(async (scope) => {
  scope.get(
    '/tags',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'listTags',
        tags: ['Tags'],
        response: { '2xx': Type.Array(TagsSchema) },
      },
    },
    async function (request) {
      return await this.crmServices.tags.listTags(request.session.user.id)
    },
  )

  scope.get(
    '/tags/filter',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'listTagsFilter',
        tags: ['Tags'],
        querystring: ListTagsByFilterSchema,
        response: { '2xx': PaginateOutputSchema(TagsSchema) },
      },
    },
    async function (request) {
      return await this.crmServices.tags.listTagsFilter(request.session.user.id, request.query)
    },
  )

  scope.post(
    '/tags',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createTag',
        tags: ['Tags'],
        body: CreateTagsSchema,
        response: { '2xx': TagsSchema },
      },
    },
    async function (request) {
      return await this.crmServices.tags.createTag(request.body, request.session.user.id)
    },
  )

  scope.get(
    '/tags/:tagId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getTag',
        tags: ['Tags'],
        params: Type.Object({ tagId: Uuid }),
        response: { '2xx': TagsSchema },
      },
    },
    async function (request) {
      return await this.crmServices.tags.getTag(request.params.tagId, request.session.user.id)
    },
  )

  scope.put(
    '/tags/:tagId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'updateTag',
        tags: ['Tags'],
        params: Type.Object({ tagId: Uuid }),
        body: UpdateTagsSchema,
        response: { '2xx': TagsSchema },
      },
    },
    async function (request) {
      return await this.crmServices.tags.updateTag(
        request.params.tagId,
        request.body,
        request.session.user.id,
      )
    },
  )

  scope.delete(
    '/tags/:tagId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'deleteTag',
        tags: ['Tags'],
        params: Type.Object({ tagId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (request) {
      return await this.crmServices.tags.deleteTag(request.params.tagId, request.session.user.id)
    },
  )

  scope.post(
    '/tags/:tagId/clone',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'cloneTag',
        tags: ['Tags'],
        params: Type.Object({ tagId: Uuid }),
        response: { '2xx': TagsSchema },
      },
    },
    async function (request) {
      return await this.crmServices.tags.cloneTag(request.params.tagId, request.session.user.id)
    },
  )

  scope.post(
    '/tags/:tagId/apply',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'applyTagToLeads',
        tags: ['Leads'],
        params: Type.Object({ tagId: Uuid }),
        body: Type.Object({ leadIds: Type.Array(Uuid) }),
        response: {
          '2xx': Type.Object({ applied: Type.Number() }),
        },
      },
    },
    async function (request) {
      return await this.crmServices.tags.applyTagToLeads(
        request.body.leadIds,
        request.params.tagId,
        request.log,
      )
    },
  )

  scope.delete(
    '/tags/:tagId/remove',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'removeTagFromLeads',
        tags: ['Leads'],
        params: Type.Object({ tagId: Uuid }),
        body: Type.Object({ leadIds: Type.Array(Uuid) }),
        response: {
          '2xx': Type.Object({ deleted: Type.Number() }),
        },
      },
    },
    async function (request) {
      return await this.crmServices.tags.deleteTagFromLeads(
        request.body.leadIds,
        request.params.tagId,
        request.log,
      )
    },
  )

  scope.delete(
    '/tags/:tagId/remove/internal',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'removeTagFromLeadsInternal',
        tags: ['Leads'],
        params: Type.Object({ tagId: Uuid }),
        body: Type.Object({ leadIds: Type.Array(Uuid) }),
        response: {
          '2xx': Type.Object({ deleted: Type.Number() }),
        },
      },
    },
    async function (request) {
      return await this.crmServices.tags.deleteTagFromLeads(
        request.body.leadIds,
        request.params.tagId,
        request.log,
      )
    },
  )

  scope.post(
    '/tags/batch/apply-tags-to-leads',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'batchApplyTagsToLeads',
        tags: ['Leads'],
        body: Type.Object({
          leadIds: Type.Array(Uuid),
          tagIds: Type.Array(Uuid),
        }),
        response: {
          '2xx': Type.Object({ applied: Type.Number() }),
        },
      },
    },
    async function (request) {
      return await this.crmServices.tags.batchApplyTagsToLeads(
        request.body.leadIds,
        request.body.tagIds,
        request.log,
      )
    },
  )
})
