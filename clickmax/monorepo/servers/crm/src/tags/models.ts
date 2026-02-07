import { PaginateInputSchema } from '@clickmax/models/base'
import { HexSchema } from '@clickmax/models/crm'
import { type Static, Type } from '@sinclair/typebox'

export type CreateTagsSchema = Static<typeof CreateTagsSchema>
export const CreateTagsSchema = Type.Object({
  name: Type.String(),
  color: Type.Optional(HexSchema),
  system: Type.Optional(Type.Boolean()),
})

export type UpdateTagsSchema = Static<typeof UpdateTagsSchema>
export const UpdateTagsSchema = Type.Partial(CreateTagsSchema)

export type ListTagsByFilterSchema = Static<typeof ListTagsByFilterSchema>
export const ListTagsByFilterSchema = PaginateInputSchema({
  name: Type.Optional(Type.String()),
})
