import { type Static, Type } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createStepSchema } from './base.js'

export type SequenceStepInputSchema = Static<typeof SequenceStepInputSchema>
export const SequenceStepInputSchema = Type.Object(
  {
    stepIds: Type.Array(Uuid),
  },
  { $id: 'SequenceStepInput' },
)

export type SequenceStepSchema = Static<typeof SequenceStepSchema>
export const SequenceStepSchema = createStepSchema(
  'sequence',
  {
    input: Type.Ref(SequenceStepInputSchema),
  },
  { $id: 'SequenceStep' },
)
