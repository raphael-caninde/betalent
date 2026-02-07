import { type Projects, ProjectsSchema } from '@clickmax/models/api'
import { AscDescSchema, PaginateInputSchema, StringEnum } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type ListProjectsSchema = Static<typeof ListProjectsSchema>
export const ListProjectsSchema = PaginateInputSchema({
  search: Type.Optional(Type.String()),
  isActive: Type.Boolean({ default: true }),
  isImported: Type.Optional(Type.Boolean()),
  orderBy: StringEnum(['active', 'name', 'slug', 'createdAt'] satisfies (keyof Projects)[], {
    default: 'createdAt',
  }),
  orderByMode: AscDescSchema,
})

export type FilterProjectsSchema = Static<typeof FilterProjectsSchema>
export const FilterProjectsSchema = Type.Array(
  Type.Pick(ProjectsSchema, ['active', 'id', 'imageIconUrl', 'name', 'slug']),
)

export type ProjectWithDependencesCount = Static<typeof ProjectWithDependencesCount>
export const ProjectWithDependencesCount = Type.Composite([
  ProjectsSchema,
  Type.Object({
    metrics: Type.Object({
      pageCount: Type.Number({ default: 0 }),
      funnelCount: Type.Number({ default: 0 }),
      cloakerCount: Type.Number({ default: 0 }),
    }),
  }),
])
