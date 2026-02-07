import { PacksSchema } from '@clickmax/models/api'
import { AscDescSchema, PaginateInputSchema, StringEnum, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type CreatePackSchema = Static<typeof CreatePackSchema>
export const CreatePackSchema = Type.Object({
  name: PacksSchema.properties.name,
  funnelIds: Type.Optional(PacksSchema.properties.funnels),
  pageIds: Type.Optional(PacksSchema.properties.pages),
  cloakerIds: Type.Optional(PacksSchema.properties.cloakers),
  assetIds: Type.Optional(PacksSchema.properties.assets),
  flowIds: Type.Optional(PacksSchema.properties.flows),
})

export type CreatePackResponse = Static<typeof CreatePackResponse>
export const CreatePackResponse = Type.Composite([
  Type.Object({
    ownerId: Uuid,
  }),
  PacksSchema,
])

export type ListPacksQuerystringSchema = Static<typeof ListPacksQuerystringSchema>
export const ListPacksQuerystringSchema = PaginateInputSchema({
  order: Type.Optional(AscDescSchema),
  column: Type.Optional(StringEnum(['createdAt', 'updatedAt', 'name'], { default: 'createdAt' })),
})

export type AppendToPackSchema = Static<typeof AppendToPackSchema>
export const AppendToPackSchema = Type.Partial(CreatePackSchema)

export type UpdatePackSchema = Static<typeof UpdatePackSchema>
export const UpdatePackSchema = Type.Partial(CreatePackSchema)

export type GetPackResponseSchema = Static<typeof GetPackResponseSchema>
export const GetPackResponseSchema = Type.Object({
  id: PacksSchema.properties.id,
  name: PacksSchema.properties.name,
  createdAt: PacksSchema.properties.createdAt,
  updatedAt: PacksSchema.properties.updatedAt,
  funnels: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
    }),
  ),
  pages: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
    }),
  ),
  cloakers: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
    }),
  ),
  assets: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
    }),
  ),
  flows: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
    }),
  ),
})
