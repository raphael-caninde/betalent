import { ConfigSchema } from '@clickmax/models/affiliates'
import { UsersSchema } from '@clickmax/models/api'
import { Nullable, PaginateOutputSchema } from '@clickmax/models/base'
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

export type ListOwnersResponse = Static<typeof ListOwnersResponse>
export const ListOwnersResponse = PaginateOutputSchema(
  Type.Object({
    id: UsersSchema.properties.id,
    name: Type.String(),
    email: UsersSchema.properties.email,
    requestDate: Type.String(),
    status: ConfigSchema.properties.status,
    isFeatured: UsersSchema.properties.isFeatured,
    daysAsFeatured: Type.Number(),
    numberOfAffiliates: Type.Number(),
  }),
)

export type PaginationParams = Static<typeof PaginationParams>
export const PaginationParams = Type.Object({
  page: Type.Optional(Type.Number()),
  perPage: Type.Optional(Type.Number()),
  order: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
  column: Type.Optional(Type.Union([Type.Literal('featuredAt'), Type.Literal('firstName')])),
  searchTerm: Type.Optional(Type.String()),
})
