import type {
  TriggerChannelWhatsapp,
  TriggerEventCheckoutPageAccess,
  TriggerEventCheckoutSubscriptionCreated,
  TriggerEventCheckoutTransactionCreated,
  TriggerEventCheckoutTransactionPaid,
  TriggerStepBroadcast,
} from '@clickmax/flows-sdk'
import dayjs from 'dayjs'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import {
  isBroadcastTriggerStep,
  isCheckoutEventTriggerStep,
  isEventTriggerStep,
  isLeadEventTriggerStep,
  isTagEventTriggerStep,
  isTriggerStep,
  isWhatsappChannelStep,
  normalizeTriggerTagId,
  type TriggerEventLeadStep,
  type TriggerEventTagStep,
} from '@/entities/workflow/lib/step-helpers/trigger'
import type { Validate } from '@/entities/workflow/lib/validation/validation-factory'
import { createValidator } from '@/entities/workflow/lib/validation/validation-factory'
import { FlowValidationAction } from '@/entities/workflow/lib/validation/validation-helpers'
import {
  isFlowInteractive,
  isFlowNumberInvalid,
} from '@/entities/workflow/lib/validation/validators/utils/whatsapp'
import { isValidUuid } from '@/shared/lib/uuid-helpers'

type ValidateTriggerEventTag = Validate<TriggerEventTagStep>

const validateTriggerEventTag = createValidator<ValidateTriggerEventTag>({
  when: isTagEventTriggerStep,
  rules: [
    {
      code: 'trigger.event.requiredEventDetails',
      validate: (s) => {
        const tagId = normalizeTriggerTagId(s.triggerEventMatch?.tagId)

        return isValidUuid(tagId)
      },
    },
  ],
})

type ValidateTriggerEventLead = Validate<TriggerEventLeadStep>

const validateTriggerEventLead = createValidator<ValidateTriggerEventLead>({
  when: isLeadEventTriggerStep,
  rules: [
    {
      code: 'trigger.event.requiredEventDetails',
      validate: ({ triggerEventMatch }) => isValidUuid(triggerEventMatch?.pageId),
    },
  ],
})

type ValidateTriggerEventCheckout = Validate<
  | TriggerEventCheckoutPageAccess
  | TriggerEventCheckoutSubscriptionCreated
  | TriggerEventCheckoutTransactionCreated
  | TriggerEventCheckoutTransactionPaid
>

const validateTriggerEventCheckout = createValidator<ValidateTriggerEventCheckout>({
  when: isCheckoutEventTriggerStep,
  rules: [
    {
      code: 'trigger.event.checkout.requiredProduct',
      break: true,
      validate: (step) => isValidUuid(getStepMetadata(step)?.productId),
    },
    {
      code: 'trigger.event.checkout.requiredOffer',
      validate: ({ triggerEventMatch }) => isValidUuid(triggerEventMatch?.offerId),
    },
  ],
})

type ValidateTriggerEvent = ValidateTriggerEventTag | ValidateTriggerEventLead

const validateTriggerEvent = createValidator<ValidateTriggerEvent>({
  when: isEventTriggerStep,
  rules: [
    { validator: validateTriggerEventTag },
    { validator: validateTriggerEventLead },
    { validator: validateTriggerEventCheckout },
  ],
})

type ValidateTriggerBroadcast = Validate<TriggerStepBroadcast>

const broadcastTypes = ['manual', 'scheduled'] as const

const validateTriggerBroadcast = createValidator<ValidateTriggerBroadcast>({
  when: isBroadcastTriggerStep,
  breakAny: true,
  rules: [
    {
      code: 'trigger.broadcast.setupStart',
      validate: (s) => !!s?.input?.type && broadcastTypes.includes(s?.input?.type),
    },
    {
      code: 'trigger.broadcast.requiredList',
      validate: (s) => isValidUuid(s?.input?.listId),
    },
    {
      code: 'trigger.broadcast.invalidDate',
      validate: (s) => {
        if (s.input?.type !== 'scheduled') return true

        return dayjs().isBefore(s.input?.date, 'minute')
      },
    },
  ],
})

type ValidateTriggerWhatsapp = Validate<TriggerChannelWhatsapp>
const validateTriggerWhatsapp = createValidator<ValidateTriggerWhatsapp>({
  type: 'whatsapp',
  when: isWhatsappChannelStep,
  rules: [
    {
      code: 'whatsapp.invalidNumber',
      validate: async ({ triggerEventMatch }, _i, _s, _m, ctx) => {
        if (!isFlowInteractive(ctx))
          return isFlowNumberInvalid(ctx) ? { action: FlowValidationAction.ConnectWhatsapp } : true

        const allocationId = triggerEventMatch?.instanceAllocationId ?? ''
        const allocations = await ctx.getWhatsappAllocations()
        return !!allocations.find((a) => a.id === allocationId)
      },
    },
  ],
})

type ValidateTrigger = ValidateTriggerEvent | ValidateTriggerBroadcast | ValidateTriggerWhatsapp

export const validateTriggerStep = createValidator<ValidateTrigger>({
  type: 'trigger',
  when: isTriggerStep,
  breakAny: true,
  rules: [
    {
      code: 'trigger.empty',
      validate: ({ input }) => Boolean(input),
    },
    { validator: validateTriggerEvent },
    { validator: validateTriggerBroadcast },
    { validator: validateTriggerWhatsapp },
  ],
})
