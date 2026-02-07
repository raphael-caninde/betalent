import { type Static, Type } from '@sinclair/typebox'
import { createConditional } from './base.js'

export type MatchStateVariableConditionalStepSchema = Static<
  typeof MatchStateVariableConditionalStepSchema
>
export const MatchStateVariableConditionalStepSchema = createConditional(
  'matchStateVariable',
  {
    name: Type.String(),
    value: Type.Unknown(),
  },
  { $id: 'MatchStateVariableConditionalStep' },
)
