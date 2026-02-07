import type { ConditionalStepSchema, ConditionalStepSchemaTarget, Step } from '@clickmax/flows-sdk'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { AddNodeMenu } from '@/features/workflow/add-node/ui/add-node-menu'
import { SelectedNextStepButton } from '@/features/workflow/next-step-button/ui/selected-next-step-button'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { ArrowRight } from '@/shared/ui/icons'
import * as Popover from '@/shared/ui/popover'
import { useAddNewNode } from '../../add-node/lib/use-add-new-node'

interface ConditionalActionsProps {
  stepId: string
  title: string
  buttonName: string
  type: keyof ConditionalStepSchemaTarget
}

export function ConditionalActionsButton({
  stepId,
  title,
  buttonName,
  type,
}: ConditionalActionsProps) {
  const { close } = useSheet()
  const { getStepById } = useWorkflowStep()
  const step = getStepById<ConditionalStepSchema>(stepId)

  const target = type === 'true' ? step?.target?.true : step?.target?.false

  const { handleAddNewNode } = useAddNewNode({
    id: step?.id,
    isDrawerNode: true,
  })

  const stepTarget = getStepById<Step>(target || '')

  if (!stepTarget?.id) {
    return (
      <div className="mt-[42px] space-y-6 border-gray-300 border-t py-6">
        <h1 className="ml-1 font-semibold text-gray-900 text-sm">{title}</h1>

        <Popover.Popover>
          <Popover.PopoverTrigger asChild>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-2xl border border-gray-400 border-dashed px-6 py-7 transition-all ease-out hover:border-primary-500 hover:border-solid"
            >
              <span className="font-manrope font-medium text-black-base text-sm leading-[16.8px]">
                {buttonName}
              </span>
              <ArrowRight />
            </button>
          </Popover.PopoverTrigger>
          <Popover.PopoverContent
            side="right"
            sideOffset={38}
            className="max-w-[213px] p-0"
            onClick={(event) => {
              event.stopPropagation()
            }}
          >
            <AddNodeMenu onSelect={(nodeType) => void handleAddNewNode(nodeType, type)} />
          </Popover.PopoverContent>
        </Popover.Popover>
      </div>
    )
  }

  return (
    <div className="mt-[42px] space-y-6 border-gray-300 border-t py-6">
      <h1 className="ml-1 font-semibold text-gray-900 text-sm">{title}</h1>

      <SelectedNextStepButton
        nextStep={stepTarget}
        nextStepType={stepTarget.type}
        onClick={close}
      />
    </div>
  )
}
