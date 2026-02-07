import { setTimeout } from 'node:timers/promises'
import type { DebugActionStepSchema, DebugStepSchema } from '@clickmax/flows-elements'
import type { ProcessorContext, StepHandlerResult } from '../util/types.js'

export const DEBUG_TEST_WAIT_KEY = '__debug_test_wait_27022005'

/**
 * Step de debug que funciona tanto para testes quanto para actions
 */
export async function* handleDebugStep(
  step: DebugStepSchema | DebugActionStepSchema,
  instanceIds: string[],
  ctx: ProcessorContext,
): StepHandlerResult<any> {
  ctx.log.debug({ step, instanceIds })

  if (step.input[DEBUG_TEST_WAIT_KEY]) {
    await setTimeout(+step.input[DEBUG_TEST_WAIT_KEY])
  }

  for (const instanceId of instanceIds) {
    yield {
      instanceId,
      next: 'continue',
      stateToMerge: { debug: step.input },
    }
  }
}
