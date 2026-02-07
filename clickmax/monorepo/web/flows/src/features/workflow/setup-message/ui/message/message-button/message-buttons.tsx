import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext } from '@dnd-kit/sortable'
import type { ReactNode } from 'react'
import type { SendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import { isEnabledSendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useMessageButton } from '@/features/workflow/setup-message/model/use-message-button'
import { MessageButtonAdd } from '@/features/workflow/setup-message/ui/message/message-button/message-button-add'
import { MessageButtonItem } from '@/features/workflow/setup-message/ui/message/message-button/message-button-item'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

export interface MessageButtonsEnabledProps {
  step: SendButtonMessageStep
  children: ReactNode
}

export function MessageButtonsEnabled({ step, children }: MessageButtonsEnabledProps) {
  const { handleAddButton, handleDragEnd } = useMessageButton(step)

  const buttons = step.input.message.buttons

  return (
    <>
      {buttons?.length ? (
        <DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
          <SortableContext items={buttons}>
            {buttons.map((button) => (
              <MessageButtonItem key={button.id} step={step} button={button} />
            ))}
          </SortableContext>
        </DndContext>
      ) : null}
      <MessageButtonAdd onClick={handleAddButton}>{children}</MessageButtonAdd>
    </>
  )
}

export interface MessageButtonsProps {
  step: SequenceSendMessageStep
}

export function MessageButtons({ step }: MessageButtonsProps) {
  const { t } = useLocalTranslation('workflowFeatures.setupMessage.button')

  if (isEnabledSendButtonMessageStep(step))
    return <MessageButtonsEnabled step={step}>{t('addButton')}</MessageButtonsEnabled>

  return <MessageButtonAdd disabled>{t('addButton')}</MessageButtonAdd>
}
