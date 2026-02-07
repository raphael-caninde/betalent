import type { ActionStep } from '@clickmax/flows-sdk'
import { isActionStep } from '@/entities/workflow/lib/step-helpers/action'
import type { TagActionStep } from '@/entities/workflow/lib/step-helpers/action/tag'
import {
  isTagActionStep,
  normalizeActionTagId,
} from '@/entities/workflow/lib/step-helpers/action/tag'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

type ValidateTagAction = Validate<TagActionStep>

const validateTagActionStep = createValidator<ValidateTagAction>({
  type: 'action',
  when: isTagActionStep,
  rules: [
    {
      code: 'action.tag.empty',
      validate: ({ input }) => {
        const tagIds = normalizeActionTagId(input?.tagId)

        return tagIds.length > 0 && tagIds.every((tagId) => isValidUuid(tagId))
      },
    },
  ],
})

type ValidateAction = Validate<ActionStep>

export const validateActionStep = createValidator<ValidateAction>({
  type: 'action',
  when: isActionStep,
  rules: [
    {
      code: 'action.empty',
      break: true,
      validate: ({ input }) => Boolean(input),
    },
    { validator: validateTagActionStep },
  ],
})
