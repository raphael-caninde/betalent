import { type Static, Type } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createStepSchema } from './base.js'

export type InvokeStepInputSchema = Static<typeof InvokeStepInputSchema>
export const InvokeStepInputSchema = Type.Object(
  {
    flowId: Uuid,
    origin: Type.String(),
    data: Type.Optional(Type.Any()),
  },
  {
    $id: 'InvokeStepInput',
  },
)

export type InvokeStepSchema = Static<typeof InvokeStepSchema>
export const InvokeStepSchema = createStepSchema(
  'invoke',
  {
    input: Type.Ref(InvokeStepInputSchema),
  },
  {
    $id: 'InvokeStep',
  },
)
