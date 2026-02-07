import type { ConditionalStepSchema } from '@clickmax/flows-elements'
import { runConditionalStatement } from '../conditional/base.js'
import { runConditionalAnd } from '../conditional/mode/and.js'
import { runConditionalOr } from '../conditional/mode/or.js'
import { JobError } from '../util/error.js'
import { assertType, type ProcessorContext, type StepHandlerResult } from '../util/types.js'

export function handleConditionalStep(
  step: ConditionalStepSchema,
  instanceIds: string[],
  ctx: ProcessorContext,
): StepHandlerResult<ConditionalStepSchema> {
  // Perf optimization for single conditional
  if (step.input.statements.length === 1) {
    return runConditionalStatement(instanceIds, ctx, step.input.statements[0]!)
  }

  switch (step.input.mode) {
    case 'OR':
      return runConditionalOr(instanceIds, ctx, step.input.statements)

    case 'AND':
      return runConditionalAnd(instanceIds, ctx, step.input.statements)

    default:
      assertType<typeof step.input.mode, never>(true)
      throw new JobError('Unknown conditional mode', { step })
  }
}
