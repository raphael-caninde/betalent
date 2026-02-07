import type { SendMessageButton } from '@clickmax/flows-sdk'
import { useEffect, useState } from 'react'
import { newNodePosition } from '@/entities/workflow/lib/position/position-helpers'
import type { SendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import { getMessageButtonTarget } from '@/entities/workflow/lib/step-helpers/send-message'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useAddNewNode } from '@/features/workflow/add-node/lib/use-add-new-node'

export interface UseMessageButtonPopoverProps {
  step: SendButtonMessageStep
  button: SendMessageButton
}

const urlRegex = /^https:\/\/.+$/

export function useMessageButtonPopover({ step, button }: UseMessageButtonPopoverProps) {
  const [openPopover, setOpenPopover] = useState(false)
  const {
    updateSendMessageStepButtons,
    removeSendMessageButtonTarget,
    getStepById,
    getSequenceStep,
  } = useWorkflowStep()
  const { handleAddNewNode } = useAddNewNode({
    id: step.id,
    isDrawerNode: true,
  })

  const [label, setLabel] = useState(button.label)
  const [url, setUrl] = useState(button.browserUrl ?? '')

  const targetId = getMessageButtonTarget(button.id, step)

  const stepTarget = getStepById(targetId ?? '')

  const [targetType, setTargetType] = useState(stepTarget?.type)

  useEffect(() => {
    if (openPopover) return

    setLabel(button.label)
    setUrl(button.browserUrl ?? '')
    setTargetType(stepTarget?.type)
  }, [openPopover, button, stepTarget])

  const {
    input: {
      message: { buttons },
    },
  } = step

  const labelInvalid = label.trim().length < 1
  const urlInvalid = !!url && !urlRegex.test(url)

  function handleSaveButton() {
    if (!buttons?.length || labelInvalid || urlInvalid) return

    const browserUrl = url ? url : undefined
    const newBtn: SendMessageButton = { ...button, label, browserUrl }
    const newBtns = buttons.map((btn) => (btn.id === button.id ? newBtn : btn))

    updateSendMessageStepButtons(step.id, newBtns)
    setOpenPopover(false)

    if (!targetType && stepTarget) return removeSendMessageButtonTarget(step.id, button.id)
    if (!targetType || stepTarget) return

    const sequenceStep = getSequenceStep(step.id)
    const newPosition = newNodePosition(sequenceStep?.meta?.position, true)

    void handleAddNewNode(targetType, button.id, newPosition)
  }

  function handleDeleteButton() {
    if (!buttons?.length) return

    const newBtns = buttons.filter((btn) => btn.id !== button.id)

    updateSendMessageStepButtons(step.id, newBtns)
  }

  return {
    openPopover,
    setOpenPopover,
    label,
    setLabel,
    labelInvalid,
    url,
    setUrl,
    urlInvalid,
    stepTarget,
    targetType,
    setTargetType,
    handleSaveButton,
    handleDeleteButton,
  }
}
