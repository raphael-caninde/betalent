import {
  AscDescSchema,
  DateSchema,
  Nullable,
  PaginateInputSchema,
  StringEnum,
  Uuid,
} from '@clickmax/models/base'
import { AssetsSchema, AssetTypeSchema } from '@clickmax/models/editor'
import { type Static, Type } from '@sinclair/typebox'

export type ListAssetsSchema = Static<typeof ListAssetsSchema>
export const ListAssetsSchema = PaginateInputSchema({
  projectId: Type.Optional(Uuid),
  folderId: Type.Optional(Uuid),
  type: Type.Optional(Type.Array(Type.String())),
  searchText: Type.Optional(Type.String()),
  order: AscDescSchema,
  column: StringEnum(['name', 'createdAt'], { default: 'createdAt' }),
})

export type CreateAssetSchema = Static<typeof CreateAssetSchema>
export const CreateAssetSchema = Type.Object({
  path: Type.String(),
  name: Type.String(),
  type: AssetTypeSchema,
  alt: Type.Optional(Type.String()),
  folderId: Type.Optional(Uuid),
  projectId: Type.Optional(Uuid),
})

export type UpdateAssetSchema = Static<typeof UpdateAssetSchema>
export const UpdateAssetSchema = Type.Partial(
  Type.Object({
    folderId: Uuid,
    name: Type.String(),
    alt: Type.String(),
  }),
)

export type CloneAssetsSchema = Static<typeof CloneAssetsSchema>
export const CloneAssetsSchema = Type.Object({
  sourceAssetsIds: Type.Array(Uuid),

  projectId: Uuid,
  projectName: Type.String(),

  isInternalDuplication: Type.Boolean(),
  // TODO verificar optional
  affiliateId: Type.Optional(Uuid),
})

// ================================ FOLDER =====================================
export type CreateFolderSchema = Static<typeof CreateFolderSchema>
export const CreateFolderSchema = Type.Object({
  name: Type.String(),
  projectId: Uuid,
})

export type UpdateFolderSchema = Static<typeof UpdateFolderSchema>
export const UpdateFolderSchema = Type.Partial(
  Type.Object({
    name: Type.String(),
    isGlobal: Type.Boolean(),
  }),
)

export type ListFoldersSchema = Static<typeof ListFoldersSchema>
export const ListFoldersSchema = PaginateInputSchema({
  projectId: Type.Optional(Uuid),
  types: Type.Optional(Type.Array(AssetTypeSchema)),
})

export type AssetsWithAssociationSchema = Static<typeof AssetsWithAssociationSchema>
export const AssetsWithAssociationSchema = Type.Composite([
  AssetsSchema,
  Type.Object({
    addedAt: DateSchema,
    folderName: Nullable(Type.String()),
    associations: Type.Object({
      projectIds: Type.Array(Uuid),
      productIds: Type.Array(Uuid),
      affiliateIds: Type.Array(Uuid),
    }),
  }),
])

export type AssetCountRecordSchema = Static<typeof AssetCountRecordSchema>
export const AssetCountRecordSchema = Type.Composite([
  Type.Record(AssetTypeSchema, Type.Number()),
  Type.Object({
    total: Type.Number(),
    id: Uuid,
  }),
])

export type FolderCountRecordSchema = Static<typeof FolderCountRecordSchema>
export const FolderCountRecordSchema = Type.Composite([
  AssetCountRecordSchema,
  Type.Object({
    isGlobal: Nullable(Type.Boolean()),
    name: Nullable(Type.String()),
  }),
])

export type GetAssetNumbers = Static<typeof GetAssetNumbers>
export const GetAssetNumbers = Type.Object({
  project: AssetCountRecordSchema,
  folders: Type.Array(FolderCountRecordSchema),
})
