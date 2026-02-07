import { tp } from '@clickmax/api-utils'
import { IdSchema, Nullable } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const CheckoutRoutes = tp(async (scope) => {
  scope.put(
    '/offers/:id/checkout/images',
    {
      schema: {
        tags: ['Offer'],
        operationId: 'updateOfferCheckoutImages',
        params: IdSchema,
        body: Type.Object({
          imageType: Type.Enum({
            side: 'side',
            cover: 'cover',
            product: 'product',
          }),
          title: Nullable(Type.String()),
          type: Nullable(Type.String()),
          size: Nullable(Type.String()),
        }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
      onRequest: scope.authorize,
    },
    async function (request) {
      const { id: ownerId } = request.session.user
      const { id: offerId } = request.params
      const { imageType, title, type, size } = request.body

      const offer = await this.services.offer.getOffer({ id: offerId, ownerId })

      const types = {
        side: 'checkout/side',
        cover: 'checkout/cover',
        product: 'thumbnail',
      }

      const data = offer.checkoutImages

      data[imageType] = {
        title,
        type,
        size,
      }

      await this.services.offer.updateOfferCheckoutImages({ id: offerId, ownerId }, data)

      // do not wait for the invalidation to complete
      void this.s3.projects
        .invalidateFiles([ownerId, 'offers', offerId, types[imageType]])
        .catch((error) => request.log.error(error))

      return true
    },
  )
})
