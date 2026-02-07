import { MobileInfoSchema } from '@clickmax/auth'
import { type Static, Type } from '@sinclair/typebox'

export type KeyMobileInfoSchema = Static<typeof KeyMobileInfoSchema>
export const KeyMobileInfoSchema = Type.Composite([
  Type.Object({ id: Type.String() }),
  MobileInfoSchema,
])
