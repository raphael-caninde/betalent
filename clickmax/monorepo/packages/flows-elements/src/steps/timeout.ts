import { DateSchema } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createStepSchema } from './base.js'

export type TimeoutStepInputSchema = Static<typeof TimeoutStepInputSchema>
export const TimeoutStepInputSchema = Type.Object(
  {
    // Data fixa para timeout ou tempo em HORAS
    when: Type.Union([DateSchema, Type.Number({ minimum: 0 })]),
  },
  {
    $id: 'TimeoutStepInput',
  },
)

export type TimeoutStepSchema = Static<typeof TimeoutStepSchema>
export const TimeoutStepSchema = createStepSchema(
  'timeout',
  {
    input: Type.Ref(TimeoutStepInputSchema),
    target: Type.Partial(
      Type.Object({
        // caso o tempo de timeout estoure
        true: Uuid,
        // caso o tempo de timeout não estoure
        false: Uuid,
      }),
    ),
  },
  {
    $id: 'TimeoutStep',
  },
)
