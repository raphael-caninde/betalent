import type { DragEndEvent } from '@dnd-kit/core'
import type { SendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import { createMessageButton } from '@/entities/workflow/lib/step-helpers/send-message'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { arrayMoveCopy } from '@/shared/lib/array-move'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

export function useMessageButton(step: SendButtonMessageStep) {
  const { updateSendMessageStepButtons } = useWorkflowStep()
  const { t } = useLocalTranslation('workflowFeatures.setupMessage.button')

  const {
    input: {
      message: { buttons },
    },
  } = step

  function handleAddButton() {
    const btnsLength = buttons?.length ?? 0
    const newBtn = createMessageButton({
      label: t('newButtonText', { number: btnsLength + 1 }),
    })
    const newBtns = [...(buttons ?? []), newBtn]

    updateSendMessageStepButtons(step.id, newBtns)
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (!over || active.id === over.id || !buttons?.length) return

    const fromIdx = buttons.findIndex((btnOld) => btnOld.id === active.id)
    const toIdx = buttons.findIndex((btnNew) => btnNew.id === over.id)

    if (fromIdx < 0 || toIdx < 0) return

    const newBtns = arrayMoveCopy(buttons, fromIdx, toIdx)

    updateSendMessageStepButtons(step.id, newBtns)
  }

  return { handleAddButton, handleDragEnd }
}
