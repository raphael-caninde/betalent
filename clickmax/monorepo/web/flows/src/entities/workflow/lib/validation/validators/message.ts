import type {
  SendEmailMessageStep,
  SendTelegramMessageStep,
  SendWhatsAppMessageStep,
} from '@clickmax/flows-sdk'
import {
  isSendMessageStep,
  isTelegramMessageStep,
  isWhatsappMessageStep,
} from '@/entities/workflow/lib/step-helpers/send-message'
import {
  emailStepHasContent,
  isEmailMessageStep,
} from '@/entities/workflow/lib/step-helpers/send-message/email'
import { getSequenceId } from '@/entities/workflow/lib/step-helpers/sequence'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import {
  FlowValidationAction,
  FlowValidationMode,
  isNotEmptyText,
} from '@/entities/workflow/lib/validation/validation-helpers'
import {
  isFlowInteractive,
  isFlowNumberInvalid,
} from '@/entities/workflow/lib/validation/validators/utils/whatsapp'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

type ValidateSendEmail = Validate<SendEmailMessageStep>

const validateSendEmailStep = createValidator<ValidateSendEmail>({
  type: 'email',
  when: (s) => isEmailMessageStep(s),
  rules: [
    {
      break: true,
      code: 'email.empty',
      validate: (step) => emailStepHasContent(step),
    },
    {
      code: 'email.requiredSubject',
      validate: ({ input }) => isNotEmptyText(input?.message?.subject),
    },
    {
      code: 'email.requiredContent',
      validate: ({ input }) => isNotEmptyText(input?.message?.content),
    },
    {
      code: 'email.requiredSender',
      mode: FlowValidationMode.Active,
      validate: ({ input }) => isValidUuid(input?.emailSenderSignatureId),
    },
  ],
})

export type ValidateSendTelegram = Validate<SendTelegramMessageStep>
export type ValidateSendWhatsApp = Validate<SendWhatsAppMessageStep>
export type ValidateMessageContent = ValidateSendTelegram | ValidateSendWhatsApp

const validateMessageContent = createValidator<ValidateMessageContent>({
  rules: [
    {
      validate: ({ input }) => {
        if (isNotEmptyText(input?.message?.content)) return true

        const msgType = input?.message?.type ?? 'text'
        const msgCodeType = msgType === 'button' ? 'text' : msgType

        return {
          type: input?.type,
          code: `message.${msgCodeType}Required`,
        }
      },
    },
  ],
})

const validateSendTelegramStep = createValidator<ValidateSendTelegram>({
  type: 'telegram',
  when: isTelegramMessageStep,
  getStepId: (step, _, steps) => getSequenceId(step, steps),
  rules: [
    {
      code: 'telegram.requiredBot',
      validate: ({ input }) => isValidUuid(input?.telegramBotId),
    },
    { validator: validateMessageContent },
  ],
})

const validateSendWhatsappStep = createValidator<ValidateSendWhatsApp>({
  type: 'whatsapp',
  when: isWhatsappMessageStep,
  getStepId: (step, _, steps) => getSequenceId(step, steps),
  rules: [
    {
      code: 'whatsapp.requiredNumber',
      validate: ({ input }) => isValidUuid(input?.whatsappInstanceAllocationId),
    },
    { validator: validateMessageContent },
    {
      code: 'whatsapp.invalidNumber',
      validate: async ({ input }, _i, _s, _m, ctx) => {
        if (!isFlowInteractive(ctx))
          return isFlowNumberInvalid(ctx) ? { action: FlowValidationAction.ConnectWhatsapp } : true

        const allocationId = input?.whatsappInstanceAllocationId ?? ''
        const allocations = await ctx.getWhatsappAllocations()
        return !!allocations.find((a) => a.id === allocationId)
      },
    },
  ],
})

export type ValidateSendMessage = ValidateSendEmail | ValidateSendTelegram | ValidateSendWhatsApp

export const validateSendMessageStep = createValidator<ValidateSendMessage>({
  when: isSendMessageStep,
  breakAny: true,
  rules: [
    { validator: validateSendEmailStep },
    { validator: validateSendTelegramStep },
    { validator: validateSendWhatsappStep },
  ],
})
