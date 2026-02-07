import { tp } from '@clickmax/api-utils'
import { IdSchema, PaginateOutputSchema } from '@clickmax/models/base'
import {
  GetMarketplaceProjectCardsParams,
  GetMarketplaceProjectResponse,
  ProjectCardSchema,
} from './models.js'

export const MarketplaceRoutes = tp(async (scope) => {
  scope.get(
    '/marketplace/project/:id',
    {
      schema: {
        tags: ['Marketplace'],
        operationId: 'getMarketplaceProject',
        params: IdSchema,
        response: { '2xx': GetMarketplaceProjectResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      return (await this.services.marketplace.getMarketplaceProject(
        projectId,
      )) as GetMarketplaceProjectResponse
    },
  )
  scope.get(
    '/marketplace/project-cards',
    {
      schema: {
        tags: ['Marketplace'],
        operationId: 'getMarketplaceProjectCards',
        response: { '2xx': PaginateOutputSchema(ProjectCardSchema) },
        querystring: GetMarketplaceProjectCardsParams,
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { page = 1, perPage = 10, order } = request.query
      return await this.services.marketplace.getMarketplaceProjectCards({ page, perPage }, order)
    },
  )
})
