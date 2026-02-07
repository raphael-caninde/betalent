import type { CollectStep } from '@clickmax/flows-sdk'
import type { CollectStepFieldType } from '@/entities/workflow/lib/step-helpers/collect'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { getMessageStepTarget } from '@/entities/workflow/lib/step-helpers/send-message'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { isTimeoutStep, type TimeoutMode } from '@/entities/workflow/lib/step-helpers/timeout'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'

export function useMessageCollect(sequenceId: string, step: SequenceSendMessageStep) {
  const {
    getStepById,
    updateCollectStep,
    updateTimeoutStep,
    removeTimeoutStep,
    addTimeoutStepInSequence,
  } = useWorkflowStep()

  const collectStep = getStepById<CollectStep>(step.input.target?.collectId || '')

  if (!collectStep) throw new Error('Collect step not found')

  const targetId = getMessageStepTarget(step)
  const messageTarget = getStepById(targetId ?? '')
  const timeoutStep = isTimeoutStep(messageTarget) ? messageTarget : undefined
  const timeoutMetadata = getStepMetadata(timeoutStep)

  const handleUpdateCollectType = (field: CollectStepFieldType) => {
    updateCollectStep(collectStep.id, { input: { field } })
  }

  const handleToggleTimeout = (checked: boolean) => {
    if (timeoutStep?.id && !checked) {
      return removeTimeoutStep(timeoutStep.id, sequenceId)
    }

    addTimeoutStepInSequence(
      {
        meta: { hide: true, data: { time: 1, timeMode: 'minutes' } },
        input: { when: 0.01666666666 },
      },
      sequenceId,
      step.id,
    )

    return undefined
  }

  const handleTimeoutMode = (timeMode: TimeoutMode) => {
    if (!timeoutStep || !timeoutMetadata) return
    let newTime = 0
    const currentTime = timeoutMetadata.time

    switch (timeMode) {
      case 'minutes':
        newTime = currentTime / 60
        break
      case 'hours':
        newTime = currentTime
        break
      case 'days':
        newTime = currentTime * 24
        break
    }

    updateTimeoutStep(timeoutStep.id, {
      input: { when: newTime },
      meta: { data: { timeMode } },
    })
  }

  const handleChangeTimeoutTime = (time: number) => {
    if (!timeoutStep || !timeoutMetadata) return

    const timeMode = timeoutMetadata.timeMode
    let newTime = 0

    switch (timeMode) {
      case 'minutes':
        newTime = time / 60
        break
      case 'hours':
        newTime = time
        break
      case 'days':
        newTime = time * 24
        break
    }

    updateTimeoutStep(timeoutStep.id, {
      input: { when: newTime },
      meta: { data: { time } },
    })
  }

  const timeoutChecked = !!timeoutStep

  const handleUpdateCustomFieldName = (customFieldName: string) => {
    updateCollectStep(collectStep.id, { input: { customFieldName } })
  }

  return {
    collectStep,
    timeoutStep,
    timeoutChecked,
    timeoutMetadata,
    handleToggleTimeout,
    handleChangeTimeoutTime,
    handleUpdateCollectType,
    handleTimeoutMode,
    handleUpdateCustomFieldName,
  }
}
