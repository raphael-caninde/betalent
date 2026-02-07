import { type Static, Type } from '@sinclair/typebox'
import { ConditionalSchema } from '../conditionals/operator.js'
import { Uuid } from '../util/external.js'
import { createStepSchema } from './base.js'

export type ConditionalModeSchema = Static<typeof ConditionalModeSchema>
export const ConditionalModeSchema = Type.Union([Type.Literal('AND'), Type.Literal('OR')], {
  $id: 'ConditionalMode',
})

export type ConditionalInputStepSchema = Static<typeof ConditionalInputStepSchema>
export const ConditionalInputStepSchema = Type.Object(
  {
    mode: Type.Ref(ConditionalModeSchema),
    statements: Type.Array(Type.Ref(ConditionalSchema)),
  },
  { $id: 'ConditionalInputStep' },
)

export type ConditionalStepSchema = Static<typeof ConditionalStepSchema>
export const ConditionalStepSchema = createStepSchema(
  'conditional',
  {
    input: Type.Ref(ConditionalInputStepSchema),
    target: Type.Partial(
      Type.Object({
        true: Uuid,
        false: Uuid,
      }),
    ),
  },
  { $id: 'ConditionalStepSchema' },
)
