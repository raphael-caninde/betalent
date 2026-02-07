import type { Step } from '@clickmax/flows-sdk'
import { createWorkflowError } from '@/entities/workflow/lib/validation/validation-factory'
import type {
  FlowValidationMode,
  IValidationContext,
  WorkflowError,
  WorkflowStepError,
} from '@/entities/workflow/lib/validation/validation-helpers'
import { validateStepRoot } from '@/entities/workflow/lib/validation/validators'

export async function validateWorkflow(
  mode: FlowValidationMode,
  steps: Step[],
  ctx: IValidationContext,
): Promise<WorkflowError[]> {
  const result = steps.map((s, i) => validateStep(s, i, steps, mode, ctx))
  const awaited = await Promise.all(result)
  const stepErrors = awaited.flat()

  return stepErrors.reduce((acc, stepErr) => {
    const err = acc.find((e) => e.stepId === stepErr.stepId)

    if (err) err.stepErrors.push(stepErr)
    else acc.push(createWorkflowError(stepErr.stepId, [stepErr]))

    return acc
  }, [] as WorkflowError[])
}

function validateStep(
  step: Step,
  index: number,
  steps: Step[],
  mode: FlowValidationMode,
  context: IValidationContext,
): Promise<WorkflowStepError[]> {
  return validateStepRoot.validate(step, index, steps, mode, context)
}
