import { tp } from '@clickmax/api-utils'
import { CoproductionSchema, OfferSchema } from '@clickmax/models/products'
import { Type } from '@sinclair/typebox'

export const CoproductionRoutes = tp(async (scope) => {
  scope.get(
    '/coproductions',
    {
      schema: {
        tags: ['Coproduction'],
        operationId: 'getCoproductions',
        response: {
          '2xx': Type.Array(
            Type.Object({
              commission: CoproductionSchema.properties.commission,
              name: OfferSchema.properties.name,
              originalPrice: OfferSchema.properties.originalPrice,
              newPrice: Type.Optional(OfferSchema.properties.newPrice),
              type: OfferSchema.properties.type,
            }),
          ),
        },
      },
      onRequest: scope.authorize,
    },
    async (request) => {
      const { id: ownerId } = request.session.user

      const coproductions = await scope.services.coproduction.getCoproductionsByOwnerId(ownerId)

      return coproductions
    },
  )
})
