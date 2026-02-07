import { type Static, Type } from '@sinclair/typebox'
import { createConditional } from './base.js'

export type MatchLeadAttributeConditionalStepSchema = Static<
  typeof MatchLeadAttributeConditionalStepSchema
>
export const MatchLeadAttributeConditionalStepSchema = createConditional(
  'matchLeadAttribute',
  {
    name: Type.String(),
    value: Type.Unknown(),
  },
  { $id: 'MatchLeadAttributeConditionalStep' },
)
