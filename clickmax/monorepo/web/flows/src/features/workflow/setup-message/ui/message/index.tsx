import type { DelayStep, SequenceStep } from '@clickmax/flows-sdk'
import type { ComponentType } from 'react'
import { isDelayStep } from '@/entities/workflow/lib/step-helpers/delay'
import { isSendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import type {
  SequenceSendMessageStep,
  SequenceStepMessageType,
} from '@/entities/workflow/lib/step-helpers/sequence'
import { useMessageBox } from '@/features/workflow/setup-message/model/use-message-box'
import { AudioMessage } from '@/features/workflow/setup-message/ui/message/message-audio/message-audio'
import { MessageBox } from '@/features/workflow/setup-message/ui/message/message-box'
import { DelayMessage } from '@/features/workflow/setup-message/ui/message/message-delay'
import { FileMessage } from '@/features/workflow/setup-message/ui/message/message-file'
import { ImageMessage } from '@/features/workflow/setup-message/ui/message/message-image'
import { TextAreaMessage } from '@/features/workflow/setup-message/ui/message/message-text-area'
import { VideoMessage } from '@/features/workflow/setup-message/ui/message/message-video'

export interface SequenceMessageProps<
  S extends DelayStep | SequenceSendMessageStep = DelayStep | SequenceSendMessageStep,
> {
  sequenceStep: OptionalStep<SequenceStep>
  step: S
  isLastStep: boolean
}

const messageTypeMap = {
  text: TextAreaMessage,
  button: TextAreaMessage,
  delay: DelayMessage,
  audio: AudioMessage,
  video: VideoMessage,
  image: ImageMessage,
  file: FileMessage,
} as Record<SequenceStepMessageType | 'delay', ComponentType<SequenceMessageProps>>

export function SequenceMessage({ sequenceStep, step, isLastStep }: SequenceMessageProps) {
  const type = isDelayStep(step) ? 'delay' : step.input.message.type

  const { handleCopyMessage, handleRemoveMessage } = useMessageBox(sequenceStep.id, step)

  const Message = messageTypeMap[type]

  return (
    <MessageBox
      onCopyStep={handleCopyMessage}
      onRemoveStep={handleRemoveMessage}
      stepId={step.id}
      isButton={isSendButtonMessageStep(step)}
    >
      <Message step={step} sequenceStep={sequenceStep} isLastStep={isLastStep} />
    </MessageBox>
  )
}
