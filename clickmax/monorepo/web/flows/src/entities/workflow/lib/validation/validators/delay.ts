import type { DelayStep } from '@clickmax/flows-sdk'
import { isDelayStep } from '@/entities/workflow/lib/step-helpers/delay'
import { getSequenceId, getSequenceStep } from '@/entities/workflow/lib/step-helpers/sequence'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import { getSequenceStepType } from '@/entities/workflow/lib/validation/validation-helpers'

type ValidateDelay = Validate<DelayStep>

export const validateDelayStep = createValidator<ValidateDelay>({
  type: 'delay',
  when: isDelayStep,
  getStepId: (step, _, steps) => {
    const sequenceId = getSequenceId(step, steps)

    if (!sequenceId) return step.id

    return sequenceId
  },
  rules: [
    {
      code: 'delay.notConfigured',
      validate: (step, _, steps) => {
        if (step?.input?.when) return true

        const sequenceStep = getSequenceStep(step.id, steps)

        if (!sequenceStep) return false

        return { type: getSequenceStepType(sequenceStep) }
      },
    },
  ],
})
