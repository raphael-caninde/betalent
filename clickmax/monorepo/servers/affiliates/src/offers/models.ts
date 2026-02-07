import { OfferSchema } from '@clickmax/models/affiliates'
import { type Static, Type } from '@sinclair/typebox'

export type UpdateAffiliationOfferBody = Static<typeof UpdateAffiliationOfferBody>
export const UpdateAffiliationOfferBody = Type.Object({
  commission: OfferSchema.properties.commission,
  isActive: OfferSchema.properties.isActive,
})

export type AffiliationOfferResponse = Static<typeof AffiliationOfferResponse>
export const AffiliationOfferResponse = Type.Object({
  id: OfferSchema.properties.id,
  ownerId: OfferSchema.properties.ownerId,
  hash: OfferSchema.properties.hash,
  commission: OfferSchema.properties.commission,
  isActive: OfferSchema.properties.isActive,
})

export type GetActiveOffersResponse = Static<typeof GetActiveOffersResponse>
export const GetActiveOffersResponse = Type.Array(
  Type.Object({
    offerId: OfferSchema.properties.id,
    hash: OfferSchema.properties.hash,
  }),
)
