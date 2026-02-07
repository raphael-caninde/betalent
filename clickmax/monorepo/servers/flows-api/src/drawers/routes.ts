import { tp } from '@clickmax/api-utils'
import {
  GetFunnelsParams,
  GetFunnelsResponse,
  GetPagesParams,
  GetPagesResponse,
  GetProjectsResponse,
} from './models.js'

export const DrawersRouter = tp(async (scope) => {
  scope.get(
    '/drawers/projects',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Drawers'],
        operationId: 'getProjects',
        response: { '2xx': GetProjectsResponse },
      },
    },
    async function (req) {
      return await this.apiServices.drawers.getProjects(req.session.user.id)
    },
  )

  scope.get(
    '/drawers/funnels',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Drawers'],
        operationId: 'getFunnels',
        querystring: GetFunnelsParams,
        response: { '2xx': GetFunnelsResponse },
      },
    },
    async function (req) {
      return await this.apiServices.drawers.getFunnels(req.query.projectId)
    },
  )

  scope.get(
    '/drawers/pages',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Drawers'],
        operationId: 'getPages',
        querystring: GetPagesParams,
        response: { '2xx': GetPagesResponse },
      },
    },
    async function (req) {
      return await this.apiServices.drawers.getPages(req.query)
    },
  )
})
