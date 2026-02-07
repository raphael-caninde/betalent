import type { TimeoutStepSchema } from '@clickmax/flows-elements'
import type { StepHandlerResult } from '../util/types.js'

/**
 * Timeout step é um step que é utilizado para agendar um step
 */
export async function* handleTimeoutStep(
  step: TimeoutStepSchema,
  instanceIds: string[],
): StepHandlerResult<TimeoutStepSchema> {
  for (const instanceId of instanceIds) {
    yield {
      instanceId,
      next: 'true',
      schedule: step.input.when,
    }
  }
}
