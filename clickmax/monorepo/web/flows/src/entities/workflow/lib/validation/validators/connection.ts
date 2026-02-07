import type { Step } from '@clickmax/flows-sdk'
import { isTriggerStep } from '@/entities/workflow/lib/step-helpers/trigger'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import { getStepErrorType } from '@/entities/workflow/lib/validation/validation-helpers'
import { getStepsByTarget } from '@/entities/workflow/lib/workflow-helpers'

type ValidateStep = Validate<Step>

export const validateConnection = createValidator<ValidateStep>({
  type: 'connection',
  when: (s) => !isTriggerStep(s),
  rules: [
    {
      priority: 0,
      code: 'connection.missingPreviousStep',
      validate: (step, _, steps) => {
        const previousSteps = getStepsByTarget(step.id, steps)

        if (previousSteps.length) return true

        return { type: getStepErrorType(step) }
      },
    },
  ],
})
