import { type Static, Type } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createStepSchema } from './base.js'

export type UpdateFieldSchema = Static<typeof UpdateFieldSchema>
export const UpdateFieldSchema = Type.Union(
  [
    Type.Literal('email'),
    Type.Literal('telephone'),
    Type.Literal('name'),
    // Caso queira definir valores customizados na instancia
    // e não no lead.
    Type.Literal('custom'),
  ],
  { $id: 'UpdateField' },
)

export type CollectStepInputSchema = Static<typeof CollectStepInputSchema>
export const CollectStepInputSchema = Type.Object(
  {
    field: Type.Ref(UpdateFieldSchema),
    customFieldName: Type.Optional(Type.String()),
  },
  { $id: 'CollectStepInput' },
)

export type CollectStepSchema = Static<typeof CollectStepSchema>
export const CollectStepSchema = createStepSchema(
  'collect',
  {
    input: Type.Ref(CollectStepInputSchema),
    target: Type.Partial(
      Type.Object({
        // caso a resposta seja valida
        true: Uuid,
        // caso a resposta seja invalida e tenha que pedir novamente
        false: Uuid,
      }),
    ),
  },
  { $id: 'CollectStep' },
)
