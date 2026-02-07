import type { DragEndEvent } from '@dnd-kit/core'
import { DndContext } from '@dnd-kit/core'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { SortableContext } from '@dnd-kit/sortable'
import NiceModal from '@ebay/nice-modal-react'
import {
  isSendButtonMessageStep,
  isSendMessageStep,
} from '@/entities/workflow/lib/step-helpers/send-message'
import {
  isCollectOrTimeoutStep,
  type SequenceInnerStep,
} from '@/entities/workflow/lib/step-helpers/sequence'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { useSetupSequence } from '@/features/workflow/setup-message/model/use-setup-sequence'
import { EditSender } from '@/features/workflow/setup-message/ui/edit-sender'
import { SequenceMessage } from '@/features/workflow/setup-message/ui/message'
import { cn } from '@/shared/lib/classnames'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import {
  AlarmClock,
  Audio,
  Edit,
  ImageIcon,
  MessageDotsCircle,
  PaperClip,
  TextIcon,
  Video,
} from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'

interface ButtonTypeMessageProps {
  name: string
  icon: React.ReactNode
  textLeft?: boolean
  onClick?: () => void
  disabled?: boolean
}

const ButtonTypeMessage = ({
  icon,
  name,
  textLeft = false,
  onClick,
  disabled,
}: ButtonTypeMessageProps) => (
  <button
    type="button"
    disabled={disabled}
    className={cn(
      'flex w-full flex-col items-center gap-3 rounded-lg border border-gray-300 p-3 text-center font-semibold text-[9px] text-black-base leading-[120%] hover:enabled:border-gray-700 hover:enabled:text-primary-800 disabled:opacity-50',
      { 'text-left': textLeft },
    )}
    onClick={onClick}
  >
    {icon} {name}
  </button>
)

export const SetupSequenceDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const { visible, close } = useSheet()
  const {
    sequenceStep,
    innerSteps,
    handleUpdateBotId,
    handleAddAudioStep,
    handleAddFileStep,
    handleAddImageStep,
    handleAddMessageStep,
    handleAddVideoStep,
    handleAddCollectStep,
    handleAddDelayStep,
    moveInnerSteps,
  } = useSetupSequence(stepId)

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const sortSteps = innerSteps as Array<OptionalStep<SequenceInnerStep>>

    let quantity = 1
    const fromIdx = sortSteps.findIndex((stepOld) => stepOld.id === active.id)
    const toIdx = sortSteps.findIndex((stepNew) => stepNew.id === over.id)

    if (
      fromIdx < 0 ||
      toIdx < 0 ||
      isSendButtonMessageStep(sortSteps[fromIdx]) ||
      isSendButtonMessageStep(sortSteps[toIdx])
    )
      return

    const messageStep = sortSteps[fromIdx]

    if (isSendMessageStep(messageStep)) {
      const collectId = messageStep.input?.target?.collectId
      const collectIdx = sortSteps.findIndex((step) => step.id === collectId)

      if (collectIdx > fromIdx) quantity += collectIdx - fromIdx
    }

    moveInnerSteps(fromIdx, toIdx, quantity)
  }

  const { t } = useLocalTranslation('workflowFeatures.setupMessage')

  const messageTypes = t('messageType')

  const ButtonTypeMessageList = [
    {
      name: messageTypes.text,
      icon: <TextIcon />,
      onClick: handleAddMessageStep,
    },
    {
      name: messageTypes.image,
      icon: <ImageIcon />,
      onClick: handleAddImageStep,
    },
    {
      name: messageTypes.audio,
      icon: <Audio />,
      onClick: handleAddAudioStep,
    },
    {
      name: messageTypes.file,
      icon: <PaperClip />,
      onClick: handleAddFileStep,
    },
    {
      name: messageTypes.video,
      icon: <Video />,
      onClick: handleAddVideoStep,
    },
  ]

  const ButtonTypeMessageTimeList = [
    {
      name: messageTypes.delay,
      icon: <AlarmClock />,
      onClick: handleAddDelayStep,
    },
    {
      name: messageTypes.collect,
      icon: <MessageDotsCircle />,
      onClick: handleAddCollectStep,
    },
  ]

  const isLastStepButton = isSendButtonMessageStep(innerSteps.at(-1))

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="left" className="space-y-12">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between text-black-base">
            {t('title')} <Edit />
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-col">
          <div className="flex w-full flex-col gap-6">
            <DndContext modifiers={[restrictToVerticalAxis]} onDragEnd={handleDragEnd}>
              <SortableContext items={innerSteps}>
                {innerSteps.map((step, i) => {
                  if (isCollectOrTimeoutStep(step) || !sequenceStep) return null

                  return (
                    <SequenceMessage
                      key={step.id}
                      sequenceStep={sequenceStep}
                      step={step}
                      isLastStep={i === innerSteps.length - 1}
                    />
                  )
                })}
              </SortableContext>
            </DndContext>
          </div>

          <hr className="mt-12 w-full bg-gray-300" />

          <div className="flex w-full flex-col gap-2 py-6">
            <div className="flex w-full gap-2">
              {ButtonTypeMessageList.map((button) => (
                <ButtonTypeMessage
                  key={button.name}
                  icon={button.icon}
                  name={button.name}
                  onClick={button.onClick}
                />
              ))}
            </div>
            <div className="flex w-full gap-2">
              {ButtonTypeMessageTimeList.map((button) => (
                <ButtonTypeMessage
                  key={button.name}
                  icon={button.icon}
                  name={button.name}
                  textLeft
                  onClick={button.onClick}
                />
              ))}
            </div>
          </div>

          <EditSender step={sequenceStep} onEditSender={handleUpdateBotId} />

          {!isLastStepButton ? <NextStepButton stepId={sequenceStep?.id ?? ''} /> : null}
        </div>
      </SheetContent>
    </Sheet>
  )
})
