import type {
  SendTelegramMessageStepInput,
  SendWhatsAppMessageStepInput,
} from '@clickmax/flows-sdk'
import type {
  SequenceSendMessageStep,
  SequenceStepMessageOnlyType,
} from '@/entities/workflow/lib/step-helpers/sequence'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useSequenceStep } from '@/features/workflow/setup-message/model/use-sequence-step'
import { convertTime } from '@/shared/lib/time-helpers'

export function useSetupSequence(stepId: string) {
  const sequenceStepData = useSequenceStep(stepId)
  const { sequenceStep, metadata, innerStepIds } = sequenceStepData
  const {
    updateSequenceStep,
    updateSendMessageStep,
    addMessageStep,
    addCollectStep,
    addDelayStep,
    updateSequenceSender,
    moveSequenceInnerSteps,
  } = useWorkflowStep()

  function handleUpdateBotId(botId: string) {
    updateSequenceSender(stepId, botId)
  }

  function syncSequenceTarget(addedStepId: string) {
    if (!sequenceStep || innerStepIds.length) return

    updateSequenceStep(sequenceStep.id, { target: addedStepId })
    updateSendMessageStep(addedStepId, { target: sequenceStep.target })
  }

  function baseHandleAddMessageStep(type: SequenceStepMessageOnlyType) {
    if (!sequenceStep || !metadata) return

    let input: SequenceSendMessageStep['input']

    if (metadata.type === 'telegram') {
      input = {
        type: 'telegram',
        message: { content: '', type },
        telegramBotId: metadata.botId,
      }
    } else {
      input = {
        type: 'whatsapp',
        message: { content: '', type },
        whatsappInstanceAllocationId: metadata.botId,
      }
    }

    const addedStep = addMessageStep({ input }, sequenceStep.id)
    syncSequenceTarget(addedStep.id)
  }

  const handleAddMessageStep = () => baseHandleAddMessageStep('text')
  const handleAddImageStep = () => baseHandleAddMessageStep('image')
  const handleAddAudioStep = () => baseHandleAddMessageStep('audio')
  const handleAddFileStep = () => baseHandleAddMessageStep('file')
  const handleAddVideoStep = () => baseHandleAddMessageStep('video')
  const handleAddCollectStep = () => {
    if (!sequenceStep || !metadata) return

    let input: SendTelegramMessageStepInput | SendWhatsAppMessageStepInput

    if (metadata.type === 'telegram') {
      input = {
        callback: true,
        type: 'telegram',
        message: { content: '', type: 'text' },
        telegramBotId: metadata.botId,
      }
    } else {
      input = {
        callback: true,
        type: 'whatsapp',
        message: { content: '', type: 'text' },
        whatsappInstanceAllocationId: metadata.botId,
      }
    }

    const addSendMessageStep = addMessageStep({ input }, sequenceStep.id)
    syncSequenceTarget(addSendMessageStep.id)
    const addedCollectStep = addCollectStep(
      { input: { field: 'email' }, meta: { hide: true } },
      sequenceStep.id,
    )
    syncSequenceTarget(addedCollectStep.id)
    updateSendMessageStep(addSendMessageStep.id, {
      input: { target: { collectId: addedCollectStep.id } },
    })
  }
  const handleAddDelayStep = () => {
    if (!sequenceStep) return

    const addedStep = addDelayStep(
      {
        input: { when: convertTime(3, 'seconds', 'hours') },
        meta: { hide: true, data: { timeUnity: 'seconds' } },
      },
      sequenceStep.id,
    )
    syncSequenceTarget(addedStep.id)
  }

  function moveInnerSteps(from: number, to: number, quantity = 1) {
    return moveSequenceInnerSteps(stepId, from, to, quantity)
  }

  return {
    handleAddAudioStep,
    handleAddFileStep,
    handleAddImageStep,
    handleAddMessageStep,
    handleAddVideoStep,
    handleAddCollectStep,
    handleAddDelayStep,
    handleUpdateBotId,
    moveInnerSteps,
    ...sequenceStepData,
  }
}
