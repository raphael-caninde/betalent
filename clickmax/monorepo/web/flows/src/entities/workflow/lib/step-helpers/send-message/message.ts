import type { SendMessageStep } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'

export interface MessageStepMetadata {
  fileName?: string
  fileSize?: number
  fileType?: string
  isRecorded?: boolean
}

export interface MessageFileAsset {
  url: string
  type: string
  name: string
}

export function getMessageFileAsset(step: SequenceSendMessageStep): MessageFileAsset | null {
  const currentMessage = step.input.message
  const metadata = getStepMetadata(step)
  const fileName = metadata?.fileName

  if (!currentMessage || fileName === undefined) return null

  return {
    url: currentMessage.content || '',
    type: currentMessage.type || '',
    name: fileName,
  }
}

export const isSendMessageStep = isStepType<SendMessageStep>(
  (step) => step?.type === 'send_message',
)

export const isSequenceSendMessageStep = isStepType<SequenceSendMessageStep>(
  (step) =>
    isSendMessageStep(step) && (step.input?.type === 'whatsapp' || step.input?.type === 'telegram'),
)

export function getMessageStepTarget(step: OptionalStep<SequenceSendMessageStep>) {
  return typeof step.target === 'object' ? step.target.default : step.target
}
