import type { SendEmailMessageStep } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

export const isEmailMessageStep = isStepType<SendEmailMessageStep>(
  (step) => step?.input?.type === 'email',
)

export function emailStepHasContent(
  step?: OptionalStep<SendEmailMessageStep>,
): step is SendEmailMessageStep {
  return Boolean(
    step &&
      (isValidUuid(step.input?.emailSenderSignatureId) ||
        step.input?.message?.content ||
        step.input?.message?.subject),
  )
}
