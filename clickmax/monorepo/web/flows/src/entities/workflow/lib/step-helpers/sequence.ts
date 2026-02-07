import type {
  CollectStep,
  DelayStep,
  SendTelegramMessageStep,
  SendTelegramMessageStepInputMessage,
  SendTelegramMessageStepInputType,
  SendWhatsAppMessageStep,
  SendWhatsAppMessageStepInputMessage,
  SendWhatsAppMessageStepInputType,
  SequenceStep,
  Step,
  TimeoutStep,
} from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { isCollectStep } from '@/entities/workflow/lib/step-helpers/collect'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { isSendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import { isTimeoutStep } from '@/entities/workflow/lib/step-helpers/timeout'

export type SequenceStepChannelType =
  | SendTelegramMessageStepInputType
  | SendWhatsAppMessageStepInputType

export type SequenceStepMessageType = (
  | SendTelegramMessageStepInputMessage
  | SendWhatsAppMessageStepInputMessage
)['type']

export type SequenceStepMessageOnlyType = Exclude<SequenceStepMessageType, 'button'>

export type SequenceSendMessageStep = SendWhatsAppMessageStep | SendTelegramMessageStep

export type SequenceInnerStepType = SequenceStepMessageType | 'delay'

export type SequenceInnerStep = SequenceSendMessageStep | DelayStep | CollectStep | TimeoutStep

export interface SequenceStepMetadata {
  next?: string
  type: SequenceStepChannelType
  botId: string
}

export const isSequenceStep = isStepType<SequenceStep>((step) => step?.type === 'sequence')

export const isTelegramSequenceStep = isStepType<SequenceStep>(
  (step) => isSequenceStep(step) && getSequenceStepType(step) === 'telegram',
)

export const isWhatsappSequenceStep = isStepType<SequenceStep>(
  (step) => isSequenceStep(step) && getSequenceStepType(step) === 'whatsapp',
)

export function getSequenceInnerStepType(
  step: SequenceSendMessageStep | DelayStep,
): SequenceInnerStepType {
  return step.type === 'delay' ? 'delay' : step.input.message.type
}

export function getSequenceStepFromLastStepId(stepId: string, steps: OptionalStep<Step>[]) {
  return steps.find(
    (step) =>
      isSequenceStep(step) &&
      step.input?.stepIds?.length &&
      step.input.stepIds[step.input.stepIds.length - 1] === stepId,
  ) as OptionalStep<SequenceStep> | undefined
}

export const getSequenceStep = (stepId: string, steps: Array<OptionalStep<Step>>) =>
  steps.find((s) => isSequenceStep(s) && s.input?.stepIds?.includes(stepId)) as
    | SequenceStep
    | undefined

export const getSequenceId = (step: OptionalStep<Step>, steps: Step[]) =>
  getSequenceStep(step.id, steps)?.id ?? ''

export const getSequenceStepType = (step: OptionalStep<SequenceStep>) => getStepMetadata(step)?.type

export const isCollectOrTimeoutStep = isStepType<TimeoutStep | CollectStep>(
  (step) => isCollectStep(step) || isTimeoutStep(step),
)

export function setSequenceInnerStepTarget(
  innerStep: OptionalStep<SequenceInnerStep>,
  targetId: string,
) {
  innerStep.target ??= {}

  if (isCollectStep(innerStep)) innerStep.target.true = targetId
  else if (isTimeoutStep(innerStep)) innerStep.target.false = targetId
  else if (!isSendButtonMessageStep(innerStep)) innerStep.target = targetId
}
