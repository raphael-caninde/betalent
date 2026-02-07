import { tp } from '@clickmax/api-utils'
import { Nullable, PaginateInputSchema, PaginateOutputSchema, Uuid } from '@clickmax/models/base'
import { CrmListFilterSchema, ListsSchema } from '@clickmax/models/crm'
import { Type } from '@sinclair/typebox'
import { SimpleLeadsSchema } from '../leads/models.js'
import {
  CreateListByMessageAndMetricSchema,
  CreateListsSchema,
  ListAutocompleteSchema,
  ListWithFilterSchema,
  ListWithLeadsCountSchema,
  UpdateListSchema,
} from './models.js'

export const ListsRoutes = tp(async (scope) => {
  scope.get(
    '/lists',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getLists',
        tags: ['Lists'],
        querystring: PaginateInputSchema({}),
        response: { '2xx': PaginateOutputSchema(ListWithLeadsCountSchema) },
      },
    },
    async function (req) {
      return await this.crmServices.lists.getLists(req.query, req.session.user.id)
    },
  )

  scope.get(
    '/lists/:listId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getListById',
        tags: ['Lists'],
        params: Type.Object({ listId: Uuid }),
        response: { '2xx': ListWithFilterSchema },
      },
    },
    async function (req) {
      return await this.crmServices.lists.getListById(req.params.listId, req.session.user.id)
    },
  )

  scope.put(
    '/lists/:listId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'editList',
        tags: ['Lists'],
        params: Type.Object({ listId: Uuid }),
        body: UpdateListSchema,
        response: { '2xx': ListsSchema },
      },
    },
    async function (req) {
      return await this.crmServices.lists.updateList(
        req.params.listId,
        req.body,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/lists',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createList',
        tags: ['Lists'],
        body: CreateListsSchema,
        response: { '2xx': ListsSchema },
      },
    },
    async function (req) {
      return await this.crmServices.lists.createList(req.body, req.session.user.id)
    },
  )

  scope.post(
    '/lists/:listId/clone',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'cloneList',
        tags: ['Lists'],
        params: Type.Object({ listId: Uuid }),
        response: { '2xx': ListsSchema },
      },
    },
    async function (req) {
      return await this.crmServices.lists.cloneList(req.params.listId, req.session.user.id)
    },
  )

  scope.post(
    '/lists/:listId/leads',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getLeadsByList',
        tags: ['Lists'],
        querystring: PaginateInputSchema({}),
        params: Type.Object({ listId: Uuid }),
        response: { '2xx': PaginateOutputSchema(SimpleLeadsSchema) },
      },
    },
    async function (req) {
      return await this.crmServices.lists.getLeadsByList(
        req.params.listId,
        req.query,
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/lists/autocomplete',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getListAutocompletes',
        tags: ['Lists'],
        response: { '2xx': ListAutocompleteSchema },
      },
    },
    async function (req) {
      return await this.crmServices.lists.getListAutocompletes(req.session.user.id)
    },
  )

  scope.delete(
    '/lists/:listId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'deleteListById',
        tags: ['Lists'],
        params: Type.Object({ listId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.crmServices.lists.deleteListById(req.params.listId, req.session.user.id)
    },
  )

  scope.get(
    '/lists/count-by-filter',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'countLeadsInListByFilter',
        tags: ['Lists'],
        querystring: CrmListFilterSchema,
        response: { '2xx': Type.Object({ count: Type.Number() }) },
      },
    },
    async function (req) {
      const count = await this.crmServices.lists.countLeadsByFilter(req.query, req.session.user.id)
      return { count }
    },
  )

  scope.post(
    '/lists/batch-add-leads',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'batchAddLeadsToLists',
        tags: ['Lists'],
        body: Type.Object({
          listIds: Type.Array(Uuid),
          filter: Nullable(CrmListFilterSchema),
        }),
      },
    },
    async function (req) {
      return await this.crmServices.lists.batchAddLeadsToLists(
        req.body.listIds,
        req.body.filter,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/lists/create-by-message-and-metric',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createListByMessageAndMetric',
        tags: ['Lists'],
        body: CreateListByMessageAndMetricSchema,
        response: { '2xx': Type.Object({ listId: Uuid }) },
      },
    },
    async function (req) {
      return await this.crmServices.lists.createListByMessageAndMetric(
        req.session.user.id,
        req.body,
      )
    },
  )
})
