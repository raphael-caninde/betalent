import type {
  SendMessageButton,
  SendWhatsAppMessageStep,
  SendWhatsAppMessageStepTargetAnyOf,
} from '@clickmax/flows-sdk'
import { nanoid } from 'nanoid'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'

export type SendButtonMessageStep = SendWhatsAppMessageStep
export type SendButtonMessageStepTarget = SendWhatsAppMessageStepTargetAnyOf

export const isEnabledSendButtonMessageStep = isStepType<SendButtonMessageStep>(
  (step) => step?.input?.type === 'whatsapp',
  // for testing only
  // step?.input?.type === 'telegram'
)

export const isSendButtonMessageStep = isStepType<
  SendButtonMessageStep,
  SendButtonMessageStep & {
    input: { message: { buttons: SendMessageButton[] } }
    target: SendButtonMessageStepTarget
  }
>((step) => !!step?.input?.message?.buttons?.length)

export function getButtonMessageStepTarget(
  step: OptionalStep<SequenceSendMessageStep>,
): SendButtonMessageStepTarget {
  return typeof step.target === 'object'
    ? (step.target as SendButtonMessageStepTarget)
    : { ...(step.target && { default: step.target }) }
}

export type SendMessageButtonData = Omit<SendMessageButton, 'id'>

export function createMessageButton(options: SendMessageButtonData): SendMessageButton {
  return { ...options, id: nanoid(16) }
}

export function getMessageButtonById(
  buttonId: string,
  step: OptionalStep<SequenceSendMessageStep>,
) {
  if (isSendButtonMessageStep(step))
    return step.input?.message?.buttons?.find((btn) => btn.id === buttonId)
  return
}

export function getMessageButtonTarget(
  buttonId: string,
  step: OptionalStep<SequenceSendMessageStep>,
) {
  if (typeof step.target === 'object') return step.target[buttonId]
  return
}

export function cleanSendButtonMessageTarget(
  buttons: SendMessageButton[],
  target: SendButtonMessageStepTarget,
) {
  const buttonIds = buttons.map((b) => b.id)

  return filterSendButtonMessageTarget(target, ([targetKey]) => buttonIds.includes(targetKey))
}

export function filterSendButtonMessageTarget(
  _target: NonNullable<OptionalStep<SendButtonMessageStep>['target']>,
  callback: Parameters<Array<[string, string | undefined]>['filter']>[0],
) {
  const target = typeof _target === 'string' ? { default: _target } : _target

  const filteredTargets = Object.entries(target).filter(callback)

  return Object.fromEntries(filteredTargets)
}
