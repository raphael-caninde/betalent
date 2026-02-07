import { tp } from '@clickmax/api-utils'
import { Type } from '@sinclair/typebox'
import { GetDetailsResponse, GetRankingResponse } from './models.js'

export const ExternalRoutes = tp(async (scope) => {
  scope.get(
    '/external/ranking',
    {
      onRequest: scope.outsiderAuthorize,
      schema: {
        tags: ['External'],
        operationId: 'externalGetRanking',
        response: { '2xx': GetRankingResponse },
      },
    },
    async function () {
      const ranking = await this.services.external.getRanking()

      return { ranking }
    },
  )
  scope.get(
    '/external/details',
    {
      onRequest: scope.outsiderAuthorize,
      schema: {
        tags: ['External'],
        operationId: 'externalGetDetails',
        querystring: Type.Object({
          email: Type.String(),
        }),
        response: {
          '2xx': GetDetailsResponse,
        },
      },
    },
    async function (request) {
      const { email } = request.query
      return await this.services.external.getDetails(email)
    },
  )
})
