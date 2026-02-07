import type { SequenceStep } from '@clickmax/flows-sdk'
import { isSequenceStep } from '@/entities/workflow/lib/step-helpers/sequence'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import { getSequenceStepType } from '@/entities/workflow/lib/validation/validation-helpers'

type ValidateSequence = Validate<SequenceStep>

export const validateSequenceStep = createValidator<ValidateSequence>({
  when: isSequenceStep,
  rules: [
    {
      code: 'sequence.empty',
      validate: (step) => {
        if (step.input?.stepIds?.length) return true

        return { type: getSequenceStepType(step) }
      },
    },
  ],
})
