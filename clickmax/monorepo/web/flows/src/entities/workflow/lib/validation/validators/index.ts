import type { Step } from '@clickmax/flows-sdk'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import { validateActionStep } from '@/entities/workflow/lib/validation/validators/action'
import { validateConditionalStep } from '@/entities/workflow/lib/validation/validators/conditional'
import { validateConnection } from '@/entities/workflow/lib/validation/validators/connection'
import { validateDelayStep } from '@/entities/workflow/lib/validation/validators/delay'
import { validateSendMessageStep } from '@/entities/workflow/lib/validation/validators/message'
import { validateSequenceStep } from '@/entities/workflow/lib/validation/validators/sequence'
import { validateTriggerStep } from '@/entities/workflow/lib/validation/validators/trigger'

export const validateStepRoot = createValidator<Validate<Step>>({
  breakAny: true,
  getStepId: (s) => s.id,
  rules: [
    { break: false, validator: validateConnection },
    { validator: validateSequenceStep },
    { validator: validateDelayStep },
    { validator: validateSendMessageStep },
    { validator: validateTriggerStep },
    { validator: validateActionStep },
    { validator: validateConditionalStep },
  ],
})
