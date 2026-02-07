import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import { GetImportedProjectInfoResponse } from './models.js'

export const AffiliateDashboardRoutes = tp(async (scope) => {
  scope.get(
    '/affiliate-dashboard/project-info/:id',
    {
      schema: {
        tags: ['AffiliateDashboard'],
        operationId: 'getImportedProjectInfo',
        params: IdSchema,
        response: { '2xx': GetImportedProjectInfoResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: projectId } = request.params
      const { id: affiliateId } = request.session.user
      return await this.services.affiliateDashboard.getImportedProjectInfo(affiliateId, projectId)
    },
  )
})
