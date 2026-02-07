import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import { ListOwnersResponse, PaginationParams } from './models.js'

export const OwnersRoutes = tp(async (scope) => {
  scope.get(
    '/owners/list',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Owners'],
        operationId: 'listOwners',
        querystring: PaginationParams,
        response: { '2xx': ListOwnersResponse },
      },
    },
    async function (req) {
      const {
        page = 1,
        perPage = 10,
        order = 'desc',
        column = 'featuredAt',
        searchTerm,
      } = req.query
      return await this.adminServices.owners.listOwners(
        { page, perPage },
        order,
        column,
        searchTerm,
      )
    },
  )

  scope.put(
    '/owners/:id/feature',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Projects'],
        operationId: 'updateFeaturedOwnerStatus',
        params: IdSchema,
        querystring: Type.Object({ isFeatured: Type.Boolean() }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      const { id: ownerId } = req.params
      const { isFeatured } = req.query
      return await this.adminServices.owners.updateFeaturedOwnerStatus(ownerId, isFeatured)
    },
  )
})
