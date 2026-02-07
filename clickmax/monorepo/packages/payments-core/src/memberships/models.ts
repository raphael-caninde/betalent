import { Nullable } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type CreateMembershipUserPayloadSchema = Static<typeof CreateMembershipUserPayloadSchema>
export const CreateMembershipUserPayloadSchema = Type.Object({
  email: Type.String(),
  name: Type.String(),
  document: Nullable(Type.String()),
  telephone: Nullable(
    Type.Object({
      number: Type.String(),
      countryCode: Type.String(),
      areaCode: Type.String(),
    }),
  ),
  address: Nullable(
    Type.Object({
      number: Type.String(),
      street: Type.String(),
      complement: Nullable(Type.String()),
      neighborhood: Type.String(),
      city: Type.String(),
      state: Type.String(),
      country: Type.String(),
      zipCode: Type.String(),
    }),
  ),
})

export type CreateMembershipOfferPayloadSchema = Static<typeof CreateMembershipOfferPayloadSchema>
export const CreateMembershipOfferPayloadSchema = Type.Object({
  platform: Type.String(),
  url: Nullable(Type.String()),
  productId: Type.String(),
  tokens: Type.Object({
    apiKey: Type.String(),
    apiSecret: Nullable(Type.String()),
  }),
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

export type getMembershipProductsParams = Static<typeof getMembershipProductsParams>
export const getMembershipProductsParams = Type.Object({
  apiKey: Type.String(),
  apiSecret: Type.String(),
  url: Type.String(),
  platform: Type.String(),
})

export type CreateMembershipUser = Static<typeof CreateMembershipUser>
export const CreateMembershipUser = Type.Object({
  buyer: CreateMembershipUserPayloadSchema,
  offer: CreateMembershipOfferPayloadSchema,
})
