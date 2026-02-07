import { type Static, Type } from '@sinclair/typebox'
import { TriggerStepBroadcastSchema } from '../triggers/broadcasts.js'
import { TriggerStepChannelSchema } from '../triggers/channels.js'
import { TriggerStepEventSchema } from '../triggers/events/index.js'

export type TriggerStepSchema = Static<typeof TriggerStepSchema>
export const TriggerStepSchema = Type.Union(
  [
    Type.Ref(TriggerStepBroadcastSchema),
    Type.Ref(TriggerStepChannelSchema),
    Type.Ref(TriggerStepEventSchema),
  ],
  { $id: 'TriggerStep' },
)
