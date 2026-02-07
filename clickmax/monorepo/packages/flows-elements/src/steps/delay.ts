import { DateSchema } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'
import { createStepSchema } from './base.js'

export type DelayStepInputSchema = Static<typeof DelayStepInputSchema>
export const DelayStepInputSchema = Type.Object(
  {
    // Data fixa para timeout ou tempo em HORAS
    when: Type.Union([DateSchema, Type.Number({ minimum: 0 })]),
  },
  {
    $id: 'DelayStepInput',
  },
)

export type DelayStepSchema = Static<typeof DelayStepSchema>
export const DelayStepSchema = createStepSchema(
  'delay',
  {
    input: Type.Ref(DelayStepInputSchema),
  },
  {
    $id: 'DelayStep',
  },
)
