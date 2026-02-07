import type { Step } from '@clickmax/flows-sdk'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { isSequenceStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { isTriggerStep } from '@/entities/workflow/lib/step-helpers/trigger'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { AddNodeMenu } from '@/features/workflow/add-node/ui/add-node-menu'
import { EmptyNextStepButton } from '@/features/workflow/next-step-button/ui/empty-next-step-button'
import { SelectedNextStepButton } from '@/features/workflow/next-step-button/ui/selected-next-step-button'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import * as Popover from '@/shared/ui/popover'
import { useAddNewNode } from '../../add-node/lib/use-add-new-node'

interface NextStepButtonProps {
  stepId: string
}

export function NextStepButton({ stepId }: NextStepButtonProps) {
  const { close, closeDialogById } = useSheet()

  const { getStepById } = useWorkflowStep()

  const step = getStepById<Step>(stepId)

  const target = isSequenceStep(step) ? getStepMetadata(step)?.next : step?.target

  const { handleAddNewNode } = useAddNewNode({
    id: step?.id,
    isDrawerNode: true,
  })

  const stepTarget = getStepById<Step>((target as string) || '')

  const { t } = useLocalTranslation('workflowFeatures.nextStepButton')

  if (!stepTarget?.id) {
    return (
      <div className="mt-[42px] space-y-6 border-gray-300 border-t py-6">
        <h1 className="ml-1 font-semibold text-gray-900 text-sm">{t('nextStep')}</h1>

        <Popover.Popover>
          <Popover.PopoverTrigger asChild>
            <EmptyNextStepButton>{t('emptyState')}</EmptyNextStepButton>
          </Popover.PopoverTrigger>
          <Popover.PopoverContent
            side="right"
            sideOffset={38}
            className="max-w-[213px] p-0"
            onClick={(event) => event.stopPropagation()}
          >
            <AddNodeMenu
              onSelect={(type) => {
                if (isTriggerStep(step)) {
                  void closeDialogById('SelectTriggerChannelDrawer')
                  void closeDialogById('ConnectTelegramBotDrawer')
                  void closeDialogById('ConnectWhatsappInstancesDrawer')
                }
                void handleAddNewNode(type)
              }}
            />
          </Popover.PopoverContent>
        </Popover.Popover>
      </div>
    )
  }

  return (
    <div className="mt-[42px] space-y-6 border-gray-300 border-t py-6">
      <h1 className="ml-1 font-semibold text-gray-900 text-sm">{t('nextStep')}</h1>

      <SelectedNextStepButton
        nextStep={stepTarget}
        nextStepType={stepTarget.type}
        onClick={close}
      />
    </div>
  )
}
