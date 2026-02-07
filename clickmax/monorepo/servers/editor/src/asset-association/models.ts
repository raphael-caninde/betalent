import { Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type CreateAssociationWitchAffiliateSchema = Static<
  typeof CreateAssociationWitchAffiliateSchema
>
export const CreateAssociationWitchAffiliateSchema = Type.Object({
  assetId: Uuid,
  affiliateId: Uuid,
})

export type CreateAssociationWitchprojectSchema = Static<typeof CreateAssociationWitchprojectSchema>
export const CreateAssociationWitchprojectSchema = Type.Object({
  assetId: Uuid,
  projectId: Uuid,
})

export type CreateAssociationWitchProductSchema = Static<typeof CreateAssociationWitchProductSchema>
export const CreateAssociationWitchProductSchema = Type.Object({
  assetId: Uuid,
  productId: Uuid,
})

export type CreateAssociationSchema = Static<typeof CreateAssociationSchema>
export const CreateAssociationSchema = Type.Union([
  CreateAssociationWitchProductSchema,
  CreateAssociationWitchprojectSchema,
  CreateAssociationWitchAffiliateSchema,
])

export type DeleteAssociationSchema = Static<typeof DeleteAssociationSchema>
export const DeleteAssociationSchema = Type.Partial(
  Type.Object({
    projectId: Uuid,
    productId: Uuid,
    affiliateId: Uuid,
  }),
)
