import { AffiliationSchema } from '@clickmax/models/affiliates'
import { UsersSchema } from '@clickmax/models/api'
import { Nullable } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type GetAllAffiliationsResponse = Static<typeof GetAllAffiliationsResponse>
export const GetAllAffiliationsResponse = Type.Array(
  Type.Object({
    id: AffiliationSchema.properties.id,
    ownerId: UsersSchema.properties.id,
    offerId: OfferSchema.properties.id,
    email: AffiliationSchema.properties.email,
    commission: AffiliationSchema.properties.commission,
    status: AffiliationSchema.properties.status,
    hash: AffiliationSchema.properties.hash,
    offerHash: OfferSchema.properties.hash,
    firstName: Type.Optional(UsersSchema.properties.firstName),
    lastName: Type.Optional(UsersSchema.properties.lastName),
    productName: ProductSchema.properties.name,
    totalSales: Type.Number(),
  }),
)

export type CreateAffiliationsBody = Static<typeof CreateAffiliationsBody>
export const CreateAffiliationsBody = Type.Object({
  offerId: OfferSchema.properties.id,
  affiliationsPayload: Type.Array(
    Type.Object({
      commission: AffiliationSchema.properties.commission,
      email: Type.String({ format: 'email' }),
    }),
  ),
})

export type CreateAffiliationsResponse = Static<typeof CreateAffiliationsResponse>
export const CreateAffiliationsResponse = Type.Array(
  Type.Object({
    id: AffiliationSchema.properties.id,
    email: AffiliationSchema.properties.email,
    commission: AffiliationSchema.properties.commission,
    hash: AffiliationSchema.properties.hash,
    status: AffiliationSchema.properties.status,
    affiliateId: AffiliationSchema.properties.affiliateId,
  }),
)

export type UpdateCommission = Static<typeof UpdateCommission>
export const UpdateCommission = Type.Object({
  commission: AffiliationSchema.properties.commission,
})

export type MultipleUpdateCommissionBody = Static<typeof MultipleUpdateCommissionBody>
export const MultipleUpdateCommissionBody = Type.Array(
  Type.Object({
    affiliationId: AffiliationSchema.properties.id,
    commission: AffiliationSchema.properties.commission,
  }),
)

export type GetAffiliatedProductsResponse = Static<typeof GetAffiliatedProductsResponse>
export const GetAffiliatedProductsResponse = Type.Array(
  Type.Object({
    productName: ProductSchema.properties.name,
    status: AffiliationSchema.properties.status,
    totalSales: Type.Number(),
    commission: AffiliationSchema.properties.commission,
    hash: AffiliationSchema.properties.hash,
    offerHash: OfferSchema.properties.hash,
    originalOfferStatus: OfferSchema.properties.status,
  }),
)

export type RegisterAffiliationBody = Static<typeof RegisterAffiliationBody>
export const RegisterAffiliationBody = Type.Object({
  hash: AffiliationSchema.properties.hash,
})

export type CreateClickmaxOutsiderAffiliationResponse = Static<
  typeof CreateClickmaxOutsiderAffiliationResponse
>
export const CreateClickmaxOutsiderAffiliationResponse = Nullable(
  Type.Object({
    status: AffiliationSchema.properties.status,
    commission: AffiliationSchema.properties.commission,
    hash: AffiliationSchema.properties.hash,
    offerId: AffiliationSchema.properties.offerId,
    affiliateId: AffiliationSchema.properties.affiliateId,
  }),
)
