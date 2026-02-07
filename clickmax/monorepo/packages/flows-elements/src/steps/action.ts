import { type Static, Type } from '@sinclair/typebox'
import { Uuid } from '../util/external.js'
import { createStepSchema } from './base.js'

export type AddContactToListActionInputSchema = Static<typeof AddContactToListActionInputSchema>
export const AddContactToListActionInputSchema = Type.Object(
  { listId: Uuid },
  { $id: 'AddContactToListActionInput' },
)

export type RemoveContactToListActionInputSchema = Static<
  typeof RemoveContactToListActionInputSchema
>
export const RemoveContactToListActionInputSchema = Type.Object(
  { listId: Uuid },
  { $id: 'RemoveContactToListActionInput' },
)

export type AddTagActionInputSchema = Static<typeof AddTagActionInputSchema>
export const AddTagActionInputSchema = Type.Object(
  { tagId: Type.Union([Type.Array(Uuid), Uuid]) },
  { $id: 'AddTagActionInput' },
)

export type RemoveTagActionInputSchema = Static<typeof RemoveTagActionInputSchema>
export const RemoveTagActionInputSchema = Type.Object(
  { tagId: Type.Union([Type.Array(Uuid), Uuid]) },
  { $id: 'RemoveTagActionInput' },
)

export type AddContactToListActionStepSchema = Static<typeof AddContactToListActionStepSchema>
export const AddContactToListActionStepSchema = createStepSchema(
  'action',
  {
    action: Type.Literal('addContactToList'),
    input: Type.Ref(AddContactToListActionInputSchema),
  },
  { $id: 'AddContactToListActionStep' },
)

export type RemoveContactFromListActionStepSchema = Static<
  typeof RemoveContactFromListActionStepSchema
>
export const RemoveContactFromListActionStepSchema = createStepSchema(
  'action',
  {
    action: Type.Literal('removeContactFromList'),
    input: Type.Ref(RemoveContactToListActionInputSchema),
  },
  { $id: 'RemoveContactFromListActionStep' },
)

export type AddTagActionStepSchema = Static<typeof AddTagActionStepSchema>
export const AddTagActionStepSchema = createStepSchema(
  'action',
  { action: Type.Literal('addTag'), input: Type.Ref(AddTagActionInputSchema) },
  { $id: 'AddTagActionStep' },
)

export type RemoveTagActionStepSchema = Static<typeof RemoveTagActionStepSchema>
export const RemoveTagActionStepSchema = createStepSchema(
  'action',
  {
    action: Type.Literal('removeTag'),
    input: Type.Ref(RemoveTagActionInputSchema),
  },
  { $id: 'RemoveTagActionStep' },
)

export type DebugActionStepSchema = Static<typeof DebugActionStepSchema>
export const DebugActionStepSchema = createStepSchema(
  'action',
  { action: Type.Literal('debug'), input: Type.Optional(Type.Any()) },
  { $id: 'DebugActionStep' },
)

export type ActionStepSchema = Static<typeof ActionStepSchema>
export const ActionStepSchema = Type.Union(
  [
    Type.Ref(AddContactToListActionStepSchema),
    Type.Ref(RemoveContactFromListActionStepSchema),
    Type.Ref(AddTagActionStepSchema),
    Type.Ref(RemoveTagActionStepSchema),
    Type.Ref(DebugActionStepSchema),
  ],
  { $id: 'ActionStep' },
)

export type ActionTypeSchema = Static<typeof ActionTypeSchema>
export const ActionTypeSchema = Type.Union(
  [
    Type.Literal('addContactToList'),
    Type.Literal('removeContactFromList'),
    Type.Literal('addTag'),
    Type.Literal('removeTag'),
    Type.Literal('debug'),
  ],
  {
    $id: 'ActionType',
  },
)

export const ActionActionSchema = Type.Pick(
  // Não podemos usar o ActionStepSchema pois ele é um array de refs :(
  Type.Union([
    AddContactToListActionStepSchema,
    RemoveContactFromListActionStepSchema,
    AddTagActionStepSchema,
    RemoveTagActionStepSchema,
    DebugActionStepSchema,
  ]),
  ['action'],
  {
    $id: 'ActionAction',
  },
)
