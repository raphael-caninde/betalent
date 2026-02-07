import type { ConditionalStepSchema } from '@clickmax/flows-sdk'
import {
  getConditionalsByType,
  isConditionalStep,
} from '@/entities/workflow/lib/step-helpers/conditional'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import { isNotEmptyText } from '@/entities/workflow/lib/validation/validation-helpers'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

type ValidateConditional = Validate<ConditionalStepSchema>

export const validateConditionalStep = createValidator<ValidateConditional>({
  type: 'conditional',
  when: isConditionalStep,
  rules: [
    {
      break: true,
      code: 'conditional.empty',
      validate: (s) => Boolean(s.input?.statements?.length),
    },
    {
      code: 'conditional.requiredTag',
      validate: (step) =>
        getConditionalsByType(step, 'tagApplied').every((conditional) =>
          isValidUuid(conditional.tagId),
        ),
    },
    {
      code: 'conditional.requiredContactList',
      validate: (step) =>
        getConditionalsByType(step, 'belongsToList').every((conditional) =>
          isValidUuid(conditional.listId),
        ),
    },
    {
      code: 'conditional.requiredLeadAttribute',
      validate: (step) =>
        getConditionalsByType(step, 'matchLeadAttribute').every(
          (conditional) => isNotEmptyText(conditional.name) && 'value' in conditional,
        ),
    },
  ],
})
