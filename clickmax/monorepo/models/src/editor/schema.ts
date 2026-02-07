import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
// In this way to help @clickmax/flows-elements to target web environments
import { assertSchema, DateSchema, Nullable, Uuid } from '../base/schema.js'
import type {
  AssetFolders,
  Assets,
  AssetsAssociations,
  BlockTemplates,
  Contents,
  ContentVersions,
  Pages,
  StyleGuides,
} from './types.js'

// TODO: Transformar em enum
export type AssetTypeSchema = Static<typeof AssetTypeSchema>
// String enum breaks here
export const AssetTypeSchema = Type.Union([
  Type.Literal('video'),
  Type.Literal('file'),
  Type.Literal('audio'),
  Type.Literal('image'),
  Type.Literal('code'),
  Type.Literal('zip'),
])

assertSchema<typeof AssetFoldersSchema, Selectable<AssetFolders>>(true)
export const AssetFoldersSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  isGlobal: Type.Boolean(),
  userId: Uuid,
  projectId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof AssetsSchema, Selectable<Assets>>(true)
export const AssetsSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  alt: Type.String(),
  path: Type.String(),
  type: Type.String(),
  size: Type.Number(),
  userId: Uuid,
  folderId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof AssetsAssociationsSchema, Selectable<AssetsAssociations>>(true)
export const AssetsAssociationsSchema = Type.Object({
  id: Uuid,
  assetId: Nullable(Uuid),
  projectId: Nullable(Uuid),
  productId: Nullable(Uuid),
  affiliateId: Nullable(Uuid),
  userId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof BlockTemplatesSchema, Selectable<BlockTemplates>>(true)
export const BlockTemplatesSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  thumbnail: Type.String(),
  category: Type.String(),
  isActive: Type.Boolean(),
  contentId: Uuid,
  pageId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof ContentsSchema, Selectable<Contents>>(true)
export const ContentsSchema = Type.Object({
  id: Uuid,
  model: Nullable(Type.Unknown()),
  css: Nullable(Type.String()),
  html: Nullable(Type.String()),
})

assertSchema<typeof ContentVersionsSchema, Selectable<ContentVersions>>(true)
export const ContentVersionsSchema = Type.Object({
  id: Uuid,
  model: Nullable(Type.Unknown()),
  contentId: Uuid,
  createdAt: DateSchema,
})

assertSchema<typeof PagesSchema, Selectable<Pages>>(true)
export const PagesSchema = Type.Object({
  id: Uuid,
  isTemplate: Type.Boolean(),
  userId: Uuid,
  styleGuideId: Nullable(Uuid),
  contentId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof StyleGuidesSchema, Selectable<StyleGuides>>(true)
export const StyleGuidesSchema = Type.Object({
  id: Uuid,
  name: Nullable(Type.String()),
  configs: Type.Unknown(),
  cssPath: Type.String(),
  userId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})
