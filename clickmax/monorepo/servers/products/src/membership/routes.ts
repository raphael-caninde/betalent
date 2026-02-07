import { tp } from '@clickmax/api-utils'
import {
  getMembershipProductsParams,
  getMembershipProductsResponse,
  UpdateOfferMembership,
} from './models.js'

export const MembershipRoutes = tp(async (scope) => {
  scope.post(
    '/membership',
    {
      schema: {
        tags: ['Membership'],
        operationId: 'createMembershipOffer',
        body: UpdateOfferMembership,
        response: { '2xx': UpdateOfferMembership },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user

      const offerMembership = await this.services.membership.updateOfferMembership(
        request.body,
        ownerId,
        request.log,
      )

      return offerMembership
    },
  )

  scope.get(
    '/membership/rooms',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Membership'],
        operationId: 'listMembershipRooms',
        querystring: getMembershipProductsParams,
        response: {
          '2xx': getMembershipProductsResponse,
        },
      },
    },
    async function (request) {
      const offerMembership = await this.services.membership.listMembershipRooms(
        request.query,
        request.headers.cookie!,
      )

      return offerMembership
    },
  )
})
