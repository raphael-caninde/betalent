import { type Static, Type } from '@sinclair/typebox'
import { ActionStepSchema } from './action.js'
import { CollectStepSchema } from './collect.js'
import { ConditionalStepSchema } from './conditional.js'
import { DebugStepSchema } from './debug.js'
import { DelayStepSchema } from './delay.js'
import { InvokeStepSchema } from './invoke.js'
import { SendMessageStepSchema } from './send-message.js'
import { SequenceStepSchema } from './sequence.js'
import { TimeoutStepSchema } from './timeout.js'
import { TriggerStepSchema } from './trigger.js'

export type StepSchema = Static<typeof StepSchema>
export const StepSchema = Type.Union(
  [
    Type.Ref(ActionStepSchema),
    Type.Ref(CollectStepSchema),
    Type.Ref(ConditionalStepSchema),
    Type.Ref(DebugStepSchema),
    Type.Ref(DelayStepSchema),
    Type.Ref(InvokeStepSchema),
    Type.Ref(SendMessageStepSchema),
    Type.Ref(SequenceStepSchema),
    Type.Ref(TimeoutStepSchema),
    Type.Ref(TriggerStepSchema),
  ],
  {
    $id: 'Step',
  },
)
