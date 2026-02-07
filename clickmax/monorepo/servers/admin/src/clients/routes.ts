import { tp } from '@clickmax/api-utils'
import { IdSchema, PaginateOutputSchema } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'
import type { FastifyRequest } from 'fastify'
import {
  GetClientActivitiesResponse,
  GetClientDetailsResponse,
  GetClientsRequest,
  GetClientsResponse,
} from './models.js'

/**
 * Routes for the Clients service.
 * Author: Andre von Glehn
 */
export const ClientsRoutes = tp(async (scope) => {
  scope.get(
    '/clients',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'getClients',
        tags: ['Client'],
        querystring: GetClientsRequest,
        response: { '2xx': PaginateOutputSchema(GetClientsResponse) },
      },
    },
    async function (req) {
      return await this.adminServices.clients.getClients(req.query)
    },
  )

  scope.get(
    '/clients/:id/detail',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'getClientDetails',
        tags: ['Client'],
        params: IdSchema,
        response: { '2xx': GetClientDetailsResponse },
      },
    },
    async function (req) {
      return await this.adminServices.clients.getClientDetails(req.params.id)
    },
  )

  scope.get(
    '/clients/:id/activities',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'getClientActivities',
        tags: ['Client'],
        params: IdSchema,
        querystring: Type.Object({
          page: Type.Optional(Type.Number({ default: 1, minimum: 1 })),
          limit: Type.Optional(Type.Number({ default: 10, minimum: 1 })),
        }),
        response: { '2xx': GetClientActivitiesResponse },
      },
    },
    async function (
      req: FastifyRequest<{
        Params: Static<typeof IdSchema>
        Querystring: { page?: number; limit?: number }
      }>,
    ) {
      const { id } = req.params
      const { page = 1, limit = 10 } = req.query

      return await this.adminServices.clients.getClientActivities(id, page, limit)
    },
  )

  scope.post(
    '/clients/block',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'blockUsers',
        tags: ['Client'],
        body: Type.Object({
          clientIds: Type.Array(Type.String()),
        }),
        response: { '2xx': Type.Object({ success: Type.Boolean() }) },
      },
    },
    async function (req) {
      await this.adminServices.clients.blockUsers(req.body.clientIds)
      return { success: true }
    },
  )

  scope.post(
    '/clients/unblock',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        operationId: 'unblockUsers',
        tags: ['Client'],
        body: Type.Object({
          clientIds: Type.Array(Type.String()),
        }),
        response: { '2xx': Type.Object({ success: Type.Boolean() }) },
      },
    },
    async function (req) {
      await this.adminServices.clients.unblockUsers(req.body.clientIds)
      return { success: true }
    },
  )
})
