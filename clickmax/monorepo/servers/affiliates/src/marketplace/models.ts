import { AffiliationSchema, ConfigSchema } from '@clickmax/models/affiliates'
import { ProjectsSchema, UsersSchema } from '@clickmax/models/api'
import { Nullable } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type GetMarketplaceProjectResponse = Static<typeof GetMarketplaceProjectResponse>
export const GetMarketplaceProjectResponse = Type.Object({
  owner: Type.Object({
    name: Type.String(),
    about: ConfigSchema.properties.about,
    imageUrl: UsersSchema.properties.imageUrl,
  }),
  project: Type.Object({
    id: ProjectsSchema.properties.id,
    name: ProjectsSchema.properties.name,
    content: Type.Object({
      products: Type.Boolean(),
      pages: Type.Boolean(),
      funnels: Type.Boolean(),
      flows: Type.Boolean(),
      cloakers: Type.Boolean(),
      assets: Type.Boolean(),
    }),
    description: ConfigSchema.properties.description,
    thumbnail: ConfigSchema.properties.thumbnail,
    isManualApproval: ConfigSchema.properties.isManualApproval,
  }),
  mainOffer: Nullable(
    Type.Object({
      id: OfferSchema.properties.id,
      name: ProductSchema.properties.name,
      price: OfferSchema.properties.originalPrice,
      commission: AffiliationSchema.properties.commission,
      hash: OfferSchema.properties.hash,
      type: OfferSchema.properties.type,
    }),
  ),
  otherOffers: Type.Array(
    Type.Object({
      id: OfferSchema.properties.id,
      name: ProductSchema.properties.name,
      price: OfferSchema.properties.originalPrice,
      commission: AffiliationSchema.properties.commission,
      hash: OfferSchema.properties.hash,
      type: OfferSchema.properties.type,
    }),
  ),
  offersQuantity: Type.Number(),
  tags: ConfigSchema.properties.tags,
  commissioningRule: ConfigSchema.properties.commissioningRule,
})

export type GetSimpleProjectInfoResponse = Static<typeof GetSimpleProjectInfoResponse>
export const GetSimpleProjectInfoResponse = Type.Object({
  project: Type.Object({ name: ProjectsSchema.properties.name }),
  mainOffer: Type.Null(),
  otherOffers: Type.Array(Type.Void()),
})

export type GetMarketplaceProjectCardsParams = Static<typeof GetMarketplaceProjectCardsParams>
export const GetMarketplaceProjectCardsParams = Type.Object({
  page: Type.Optional(Type.Number()),
  perPage: Type.Optional(Type.Number()),
  order: Type.Optional(
    Type.Union([
      Type.Literal('default'),
      Type.Literal('newest'),
      Type.Literal('popular'),
      Type.Literal('mostAffiliates'),
      Type.Literal('featuredProjects'),
      Type.Literal('featuredOwners'),
    ]),
  ),
})

export type ProjectCardSchema = Static<typeof ProjectCardSchema>
export const ProjectCardSchema = Type.Object({
  ownerName: Type.String(),
  projectId: ProjectsSchema.properties.id,
  projectName: ProjectsSchema.properties.name,
  thumbnail: ConfigSchema.properties.thumbnail,
  content: Type.Object({
    products: Type.Boolean(),
    pages: Type.Boolean(),
    funnels: Type.Boolean(),
    flows: Type.Boolean(),
    cloakers: Type.Boolean(),
    assets: Type.Boolean(),
  }),
  offersQuantity: Type.Number(),
  mininumCommission: Nullable(Type.Number()),
})

export type AffiliationConfigsForCards = Static<typeof AffiliationConfigsForCards>
export const AffiliationConfigsForCards = Type.Array(
  Type.Object({
    id: ConfigSchema.properties.id,
    thumbnail: ConfigSchema.properties.thumbnail,
    tags: ConfigSchema.properties.tags,
    config: ConfigSchema.properties.config,
    ownerId: UsersSchema.properties.id,
    projectId: ProjectsSchema.properties.id,
  }),
)
