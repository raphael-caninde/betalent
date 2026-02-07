import { type Static, Type } from '@sinclair/typebox'
import { createStepSchema } from './base.js'

export type DebugStepSchema = Static<typeof DebugStepSchema>
export const DebugStepSchema = createStepSchema(
  'debug',
  {
    input: Type.Optional(Type.Any()),
  },
  { $id: 'DebugStep' },
)
