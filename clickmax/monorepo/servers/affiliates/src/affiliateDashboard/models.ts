import { AffiliationSchema, ConfigSchema } from '@clickmax/models/affiliates'
import { Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

const FunnelsLinks = Type.Array(
  Type.Object({
    id: Uuid,
    name: Type.String(),
    link: Type.String({ format: 'uri' }),
  }),
)

const ProductsHashes = Type.Array(
  Type.Object({
    id: Uuid,
    name: Type.String(),
    offerHash: Type.String(),
    affiliateHash: Type.String(),
  }),
)

const OriginalProjectInfo = Type.Object({
  isActive: ConfigSchema.properties.isActive,
  ownerName: Type.String(),
  commission: AffiliationSchema.properties.commission,
  isEditableProject: ConfigSchema.properties.isEditableProject,
})

export type GetImportedProjectInfoResponse = Static<typeof GetImportedProjectInfoResponse>
export const GetImportedProjectInfoResponse = Type.Object({
  funnelsLinks: FunnelsLinks,
  productsHashes: ProductsHashes,
  originalProjectInfo: OriginalProjectInfo,
})
