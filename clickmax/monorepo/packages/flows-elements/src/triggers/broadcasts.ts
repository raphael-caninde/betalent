import { DateSchema } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'
import { createStepSchema } from '../steps/base.js'
import { Uuid } from '../util/external.js'
import { createTriggerSchema } from './base.js'

export type TriggerManualSchema = Static<typeof TriggerManualSchema>
export const TriggerManualSchema = createTriggerSchema(
  'manual',
  {
    listId: Uuid,
  },
  {
    $id: 'TriggerManual',
  },
)

export type TriggerScheduledSchema = Static<typeof TriggerScheduledSchema>
export const TriggerScheduledSchema = createTriggerSchema(
  'scheduled',
  {
    listId: Uuid,
    date: DateSchema,
  },
  {
    $id: 'TriggerScheduled',
  },
)

export type TriggerBroadcastSchema = Static<typeof TriggerBroadcastSchema>
export const TriggerBroadcastSchema = Type.Union(
  [Type.Ref(TriggerManualSchema), Type.Ref(TriggerScheduledSchema)],
  {
    $id: 'TriggerBroadcast',
  },
)

export type TriggerStepBroadcastSchema = Static<typeof TriggerStepBroadcastSchema>
export const TriggerStepBroadcastSchema = createStepSchema(
  'trigger',
  { input: Type.Ref(TriggerBroadcastSchema) },
  { $id: 'TriggerStepBroadcast' },
)
