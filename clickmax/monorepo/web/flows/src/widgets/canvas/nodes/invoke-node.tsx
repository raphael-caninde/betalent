import type { InvokeStep, Step } from '@clickmax/flows-sdk'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Handle, type NodeProps, Position, useReactFlow } from 'reactflow'
import { useAddMenuNextStep } from '@/entities/workflow/model/hooks/use-add-menu-node'
import { useFlowStepValidation, useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Node } from '@/entities/workflow/ui/node'
import { openSetupInvokeDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { Copy, Thunder, Trash } from '@/shared/ui/icons'

interface EmptyStateProps {
  stepId: string
  interactive: boolean
  children: ReactNode
}

function EmptyState({ stepId, interactive, children }: EmptyStateProps) {
  return (
    <Node.Action
      onClick={() => {
        if (interactive) void openSetupInvokeDrawer({ stepId })
      }}
    >
      <p className="text-[10px] text-gray-500">{children}</p>
    </Node.Action>
  )
}

export function InvokeNode({ id }: NodeProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.invoke' })

  const { deleteElements } = useReactFlow()
  const { getStepById, duplicateStep } = useWorkflowStep()
  const step = getStepById<InvokeStep>(id)
  const { interactive } = useFlowInteractivity()
  const metadata = step && (step.meta?.data as { flowName: string })
  const { errors, isHighlighted, state } = useFlowStepValidation(id)
  const { addMenuNextStep, connected } = useAddMenuNextStep(id)

  const nextStepDisabled = connected || !interactive

  function handleAddMenu() {
    if (nextStepDisabled) return

    addMenuNextStep()
  }

  return (
    <Node.Root>
      <Node.ValidationTooltip errors={errors}>
        <Node.Box
          className="min-w-[215px]"
          error={errors.length > 0}
          validationState={state}
          isHighlighted={isHighlighted}
        >
          <Node.Header className="h-7 bg-[#F0FCCF] text-[#628400]">
            <Node.Icon icon={Thunder} className="size-4" />
            {t('title')}
          </Node.Header>
          <Node.Content>
            {step?.input?.flowId ? (
              <button
                type="button"
                onClick={() => {
                  if (interactive) void openSetupInvokeDrawer({ stepId: id })
                }}
              >
                <p className="font-bold text-[10px] text-black-base">{metadata?.flowName}</p>
              </button>
            ) : (
              <EmptyState stepId={id} interactive={interactive}>
                {t('emptyState')}
              </EmptyState>
            )}
          </Node.Content>
          <Node.Footer disabled={nextStepDisabled} onClick={handleAddMenu}>
            <Node.FooterTitle />
            <Handle
              id="right"
              type="source"
              position={Position.Right}
              className="!relative !-right-[5px] !top-0 !size-2.5 !translate-x-0 !translate-y-0 !bg-gray-300 active:!bg-primary-400 group-hover:!bg-primary-400"
            />
          </Node.Footer>
        </Node.Box>
      </Node.ValidationTooltip>

      {interactive && (
        <Node.Options>
          <Node.Option action="delete" onClick={() => deleteElements({ nodes: [{ id }] })}>
            <Node.Icon icon={Trash} />
          </Node.Option>
          <Node.Option action="copy" onClick={() => duplicateStep(step as OptionalStep<Step>)}>
            <Node.Icon icon={Copy} />
          </Node.Option>
        </Node.Options>
      )}
      <Node.Handle type="target" position={Position.Left} />
    </Node.Root>
  )
}
