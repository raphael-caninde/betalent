import type { CollectStep, DelayStep } from '@clickmax/flows-sdk'
import { isDelayStep } from '@/entities/workflow/lib/step-helpers/delay'
import {
  createMessageButton,
  getMessageStepTarget,
  isSendButtonMessageStep,
  isSendMessageStep,
} from '@/entities/workflow/lib/step-helpers/send-message'
import {
  getSequenceInnerStepType,
  type SequenceSendMessageStep,
  type SequenceStepMessageType,
} from '@/entities/workflow/lib/step-helpers/sequence'
import { isTimeoutStep } from '@/entities/workflow/lib/step-helpers/timeout'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'

export type MessageType = SequenceStepMessageType | 'delay'

export function useMessageBox(sequenceId: string, step: SequenceSendMessageStep | DelayStep) {
  const {
    removeMessageStep,
    addMessageStep,
    addDelayStep,
    addCollectStep,
    addTimeoutStepInSequence,
    updateSendMessageStep,
    getStepById,
    removeCollectStep,
    removeTimeoutStep,
  } = useWorkflowStep()

  const handleRemoveMessage = () => {
    removeMessageStep(step.id, sequenceId)

    if (!isSendMessageStep(step)) return

    const stepCollect = getStepById<CollectStep>(step.input.target?.collectId || '')

    if (stepCollect?.id) removeCollectStep(stepCollect.id, sequenceId)

    const targetId = getMessageStepTarget(step)
    const messageTarget = getStepById(targetId ?? '')
    const stepTimeout = isTimeoutStep(messageTarget) ? messageTarget : undefined

    if (stepTimeout?.id) removeTimeoutStep(stepTimeout.id, sequenceId)
  }

  const type = getSequenceInnerStepType(step)

  const copyStepMap: Record<MessageType, () => void> = {
    audio: () => {
      if (!isSendMessageStep(step)) return

      addMessageStep({ input: step.input, meta: { data: step.meta?.data } }, sequenceId)
    },
    delay: () => {
      if (!isDelayStep(step)) return

      addDelayStep({ input: step.input, meta: { hide: true, data: step.meta?.data } }, sequenceId)
    },
    file: () => {
      if (!isSendMessageStep(step)) return

      addMessageStep({ input: step.input, meta: { data: step.meta?.data } }, sequenceId)
    },
    image: () => {
      if (!isSendMessageStep(step)) return

      addMessageStep({ input: step.input }, sequenceId)
    },
    video: () => {
      if (!isSendMessageStep(step)) return

      addMessageStep({ input: step.input, meta: { data: step.meta?.data } }, sequenceId)
    },
    text: () => {
      if (!isSendMessageStep(step)) return

      const newMessageStep = addMessageStep({ input: { ...step.input, target: {} } }, sequenceId)

      const collectStep = getStepById<CollectStep>(step.input.target?.collectId || '')

      if (collectStep?.id) {
        const newStepCollect = addCollectStep(
          { meta: collectStep.meta, input: collectStep.input },
          sequenceId,
        )

        updateSendMessageStep(newMessageStep.id, {
          input: { target: { collectId: newStepCollect.id } },
        })
      }

      const targetId = getMessageStepTarget(step)
      const messageTarget = getStepById(targetId ?? '')
      const timeoutStep = isTimeoutStep(messageTarget) ? messageTarget : undefined

      if (timeoutStep?.id) {
        addTimeoutStepInSequence(
          { meta: timeoutStep.meta, input: timeoutStep.input },
          sequenceId,
          step.id,
        )
      }
    },
    button: () => {
      if (!isSendButtonMessageStep(step)) return

      const buttons = step.input.message.buttons.map(createMessageButton)
      const message = { ...step.input.message, buttons }

      addMessageStep({ input: { ...step.input, message, target: {} } }, sequenceId)
    },
  }

  const handleCopyMessage = () => copyStepMap[type]()

  return { handleRemoveMessage, handleCopyMessage }
}
