import { AffiliationSchema, ConfigSchema } from '@clickmax/models/affiliates'
import { ProjectsSchema, UsersSchema } from '@clickmax/models/api'
import { Nullable, PaginateOutputSchema } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type ProjectInfo = Static<typeof ProjectInfo>
export const ProjectInfo = Type.Object({
  id: Type.String(),
  name: Type.String(),
  requestDate: Type.String(),
  status: ConfigSchema.properties.status,
  isFeatured: ConfigSchema.properties.isFeatured,
  daysAsFeatured: Type.Number(),
  numberOfAffiliates: Type.Number(),
  moderationInfo: Nullable(
    Type.Object({
      refusedReason: ConfigSchema.properties.refusedReason,
      internalNotes: ConfigSchema.properties.internalNotes,
      moderatorId: Nullable(UsersSchema.properties.id),
      moderatorName: Nullable(Type.String()),
      moderatedAt: Nullable(Type.String()),
    }),
  ),
})

export type ListProjectsResponse = Static<typeof ListProjectsResponse>
export const ListProjectsResponse = PaginateOutputSchema(
  Type.Object({
    owner: Type.Object({
      id: UsersSchema.properties.id,
      name: Type.String(),
      email: UsersSchema.properties.email,
      approvedProjects: Type.Number(),
      refusedProjects: Type.Number(),
      numberOfAffiliates: Type.Number(),
      isFeatured: UsersSchema.properties.isFeatured,
      daysAsFeatured: Type.Number(),
    }),
    project: ProjectInfo,
  }),
)

export type PaginationParams = Static<typeof PaginationParams>
export const PaginationParams = Type.Object({
  page: Type.Optional(Type.Number()),
  perPage: Type.Optional(Type.Number()),
  order: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
  column: Type.Optional(Type.Union([Type.Literal('requestDate'), Type.Literal('status')])),
  searchTerm: Type.Optional(Type.String()),
  approved: Type.Optional(Type.Boolean({ default: false })),
  refused: Type.Optional(Type.Boolean({ default: false })),
  pending: Type.Optional(Type.Boolean({ default: false })),
  blocked: Type.Optional(Type.Boolean({ default: false })),
})

export type GetProjectDetailsResponse = Static<typeof GetProjectDetailsResponse>
export const GetProjectDetailsResponse = Type.Object({
  owner: Type.Object({
    name: Type.String(),
    about: ConfigSchema.properties.about,
    imageUrl: UsersSchema.properties.imageUrl,
    pendingProjects: Type.Number(),
    approvedProjects: Type.Number(),
    refusedProjects: Type.Number(),
    blockedProjects: Type.Number(),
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

export type UpdateProjectRequest = Static<typeof UpdateProjectRequest>
export const UpdateProjectRequest = Type.Object({
  status: ConfigSchema.properties.status,
  refusedReason: Type.Optional(Type.Array(ConfigSchema.properties.refusedReason)),
  internalNotes: Type.Optional(ConfigSchema.properties.internalNotes),
})
