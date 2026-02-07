import type { DelayStepSchema } from '@clickmax/flows-elements'
import type { StepHandlerResult } from '../util/types.js'

export async function* handleDelayStep(
  step: DelayStepSchema,
  instanceIds: string[],
): StepHandlerResult<DelayStepSchema> {
  for (const instanceId of instanceIds) {
    yield {
      instanceId,
      next: 'continue',
      schedule: step.input.when,
    }
  }
}
