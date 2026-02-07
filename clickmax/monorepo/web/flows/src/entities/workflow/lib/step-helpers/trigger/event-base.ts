import type { TriggerStepChannel, TriggerStepEvent } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'

export const isEventTrigger = <
  const S extends (TriggerStepEvent | TriggerStepChannel)['triggerEvent'],
>(
  event: S,
) =>
  isStepType<(TriggerStepEvent | TriggerStepChannel) & { triggerEvent: S }>(
    (step) => step?.triggerEvent === event,
  )
