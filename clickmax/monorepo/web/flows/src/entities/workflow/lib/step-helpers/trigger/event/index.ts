import type { TriggerStepEvent } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import type { InferStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { mergeStep } from '@/entities/workflow/lib/workflow-factory'

export * from './checkout'
export * from './crm'

export const isEventTriggerStep = isStepType<TriggerStepEvent>(
  (step) => step?.input?.type === 'event',
)

export function saveEventTriggerStep<S extends TriggerStepEvent, OS extends OptionalStep<S>>(
  step: OS,
  triggerEventMatch: OS['triggerEventMatch'],
  data?: InferStepMetadata<OS>,
) {
  const input = { type: 'event' as const }
  const { triggerEvent } = step
  const result = mergeStep<TriggerStepEvent>(
    step,
    { input, triggerEvent, triggerEventMatch, meta: { data } },
    true,
  )

  return result
}
