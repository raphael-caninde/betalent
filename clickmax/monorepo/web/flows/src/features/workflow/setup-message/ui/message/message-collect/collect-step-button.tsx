import type { CollectStep, SequenceStep, Step, TimeoutStep } from '@clickmax/flows-sdk'
import { useState } from 'react'
import { newNodePosition } from '@/entities/workflow/lib/position/position-helpers'
import { isCollectStep } from '@/entities/workflow/lib/step-helpers/collect'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useAddNewNode } from '@/features/workflow/add-node/lib/use-add-new-node'
import { AddNodeMenu } from '@/features/workflow/add-node/ui/add-node-menu'
import { EmptyNextStepButton } from '@/features/workflow/next-step-button/ui/empty-next-step-button'
import { SelectedNextStepButton } from '@/features/workflow/next-step-button/ui/selected-next-step-button'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import * as Popover from '@/shared/ui/popover'

interface CollectStepButtonProps {
  step: OptionalStep<TimeoutStep> | OptionalStep<CollectStep>
  sequenceStep: OptionalStep<SequenceStep>
}

export function CollectStepButton({ step, sequenceStep }: CollectStepButtonProps) {
  const { close } = useSheet()

  const { getStepById } = useWorkflowStep()
  const [popoverOpen, setPopoverOpen] = useState(false)

  const { meta: sequenceMeta } = sequenceStep
  const newPosition = newNodePosition(sequenceMeta?.position, true, 'false')

  const target = isCollectStep(step) ? step.target?.false : step.target?.true

  const { handleAddNewNode } = useAddNewNode({
    id: step.id,
    isDrawerNode: true,
  })

  const stepTarget = getStepById<Step>(target || '')

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.collect')

  if (!stepTarget?.id) {
    return (
      <Popover.Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <Popover.PopoverTrigger asChild>
          <EmptyNextStepButton className="p-3">{t('button')}</EmptyNextStepButton>
        </Popover.PopoverTrigger>
        <Popover.PopoverContent
          side="right"
          sideOffset={38}
          className="max-w-[213px] p-0"
          onClick={(event) => event.stopPropagation()}
        >
          <AddNodeMenu
            onSelect={(type) => {
              setPopoverOpen(false)
              void handleAddNewNode(type, 'false', newPosition)
            }}
          />
        </Popover.PopoverContent>
      </Popover.Popover>
    )
  }

  return (
    <SelectedNextStepButton nextStep={stepTarget} nextStepType={stepTarget.type} onClick={close} />
  )
}
