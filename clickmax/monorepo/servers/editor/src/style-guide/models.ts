import { Uuid } from '@clickmax/models/base'
import { StyleGuidesSchema } from '@clickmax/models/editor'
import { type Static, Type } from '@sinclair/typebox'

export type StyleGuidesWithPagesSchema = Static<typeof StyleGuidesWithPagesSchema>
export const StyleGuidesWithPagesSchema = Type.Composite([
  StyleGuidesSchema,
  Type.Object({ pages: Type.Array(Uuid) }),
])
