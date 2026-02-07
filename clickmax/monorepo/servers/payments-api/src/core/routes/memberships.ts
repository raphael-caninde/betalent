import { tp } from '@clickmax/api-utils'
import { getMembershipProductsParams, getMembershipProductsResponse } from '@clickmax/payments-core'

export const MembershipRoutes = tp(async (scope) => {
  scope.get(
    '/membership/products',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Membership'],
        operationId: 'getMembershipProducts',
        querystring: getMembershipProductsParams,
        response: {
          '2xx': getMembershipProductsResponse,
        },
      },
    },
    async function (request) {
      return await this.paymentsServices.membership.listProducts(request.query)
    },
  )
})
