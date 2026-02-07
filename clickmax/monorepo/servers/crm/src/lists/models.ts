import { DateSchema, StringEnum, Uuid } from '@clickmax/models/base'
import { CrmListFilterSchema, ListsSchema } from '@clickmax/models/crm'
import { type Static, Type } from '@sinclair/typebox/type'

export type CreateListsSchema = Static<typeof CreateListsSchema>
export const CreateListsSchema = Type.Object({
  name: Type.String(),
  description: Type.String(),
  filter: CrmListFilterSchema,
  favorite: Type.Boolean({ default: false }),
})

export type ListWithLeadsCountSchema = Static<typeof ListWithLeadsCountSchema>
export const ListWithLeadsCountSchema = Type.Composite([
  ListsSchema,
  Type.Object({ leadsCount: Type.Integer() }),
])

export type NameIdSchema = Static<typeof NameIdSchema>
export const NameIdSchema = Type.Object({ id: Type.String(), name: Type.String() })

export type CrmListFilterWithNameIdsSchema = Static<typeof CrmListFilterWithNameIdsSchema>
export const CrmListFilterWithNameIdsSchema = Type.Composite([
  Type.Omit(CrmListFilterSchema, ['tags', 'pages', 'funnels', 'projects']),
  Type.Partial(
    Type.Object({
      tags: Type.Array(NameIdSchema),
      pages: Type.Array(NameIdSchema),
      funnels: Type.Array(NameIdSchema),
      projects: Type.Array(NameIdSchema),
    }),
  ),
])

export type ListWithFilterSchema = Static<typeof ListWithFilterSchema>
export const ListWithFilterSchema = Type.Composite([
  Type.Omit(ListsSchema, ['filter']),
  Type.Object({ leadsCount: Type.Integer() }),
  Type.Object({ filter: CrmListFilterWithNameIdsSchema }),
])

export type UtmSchema = Static<typeof UtmSchema>
export const UtmSchema = Type.Object({
  utmCampaign: Type.Array(Type.String()),
  utmContent: Type.Array(Type.String()),
  utmMedium: Type.Array(Type.String()),
  utmSource: Type.Array(Type.String()),
  utmTerm: Type.Array(Type.String()),
})

export const UtmKeys = Object.keys(UtmSchema.properties) as (keyof Static<typeof UtmSchema>)[]

export type ListAutocompleteSchema = Static<typeof ListAutocompleteSchema>
export const ListAutocompleteSchema = Type.Object({
  tags: Type.Array(NameIdSchema),
  projects: Type.Array(NameIdSchema),
  firstLeadDate: Type.Optional(DateSchema),
  lastLeadDate: Type.Optional(DateSchema),
  utm: UtmSchema,
})

export type UpdateListSchema = Static<typeof UpdateListSchema>
export const UpdateListSchema = Type.Partial(CreateListsSchema)

export type CreateListByMessageAndMetricSchema = Static<typeof CreateListByMessageAndMetricSchema>
export const CreateListByMessageAndMetricSchema = Type.Object({
  messageId: Uuid,
  metric: StringEnum(['recipients', 'opened', 'notOpened', 'clicked', 'notClicked', 'failures']),
  tag: Type.String(),
  name: Type.String(),
})
