import { Nullable } from '@clickmax/models/base'
import { OfferSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type UpdateOfferMembership = Static<typeof UpdateOfferMembership>
export const UpdateOfferMembership = Type.Object({
  offerId: OfferSchema.properties.id,
  membershipData: OfferSchema.properties.membershipData,
})

export type getMembershipProductsParams = Static<typeof getMembershipProductsParams>
export const getMembershipProductsParams = Type.Object({
  apiKey: Type.String(),
  apiSecret: Type.String(),
  url: Type.String(),
  platform: Type.String(),
})

export type getMembershipProductsResponse = Static<typeof getMembershipProductsResponse>
export const getMembershipProductsResponse = Type.Array(
  Type.Object({
    id: Type.String(),
    name: Type.String(),
    ordem: Nullable(Type.Number()),
    category: Nullable(Type.String()),
  }),
)
