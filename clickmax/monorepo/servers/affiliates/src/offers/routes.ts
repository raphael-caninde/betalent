import { tp } from '@clickmax/api-utils'
import { IdSchema } from '@clickmax/models/base'
import {
  AffiliationOfferResponse,
  GetActiveOffersResponse,
  UpdateAffiliationOfferBody,
} from './models.js'

export const AffiliationOfferRoutes = tp(async (scope) => {
  scope.get(
    '/affiliations/offers/:id',
    {
      schema: {
        tags: ['Offers'],
        operationId: 'getAffiliationOffer',
        params: IdSchema,
        response: { '2xx': AffiliationOfferResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: offerId } = request.params
      const { id: ownerId } = request.session.user
      const affiliationOffer = await this.services.affiliationOffer.getAffiliationOffer(
        offerId,
        ownerId,
      )
      return affiliationOffer
    },
  )
  scope.put(
    '/affiliations/offers/:id',
    {
      schema: {
        tags: ['Offers'],
        operationId: 'updateAffiliationOffer',
        params: IdSchema,
        body: UpdateAffiliationOfferBody,
        response: { '2xx': AffiliationOfferResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: offerId } = request.params
      const { id: ownerId } = request.session.user
      const { commission, isActive } = request.body
      const affiliationOffer = await this.services.affiliationOffer.updateAffiliationOffer(
        offerId,
        ownerId,
        commission,
        isActive,
      )
      return affiliationOffer
    },
  )
  scope.get(
    '/affiliations/offers',
    {
      schema: {
        tags: ['Offers'],
        operationId: 'getActiveOffers',
        response: { '2xx': GetActiveOffersResponse },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const ownerOffers = await this.services.affiliationOffer.getActiveOffers(ownerId)
      return ownerOffers
    },
  )
})
