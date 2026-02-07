import type { ConditionalStepSchema, Step } from '@clickmax/flows-sdk'
import { useTranslation } from 'react-i18next'
import { type NodeProps, Position, useReactFlow } from 'reactflow'
import { useAddMenuNextStep } from '@/entities/workflow/model/hooks/use-add-menu-node'
import { useFlowStepValidation, useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Node } from '@/entities/workflow/ui/node'
import { openSetupConditionalDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { Condition, Copy, Trash } from '@/shared/ui/icons'
import { ConditionalNodeDataRender } from './conditional-render'

export function ConditionalNode({ id }: NodeProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.conditional' })

  const { deleteElements } = useReactFlow()
  const { getStepById, duplicateStep } = useWorkflowStep()
  const { interactive } = useFlowInteractivity()
  const step = getStepById<ConditionalStepSchema>(id)
  const { errors, isHighlighted, state } = useFlowStepValidation(id)
  const { addMenuNextStep, isHandleConnected } = useAddMenuNextStep(id)

  const trueConnected = isHandleConnected('true')
  const falseConnected = isHandleConnected('false')

  function handleAddMenu(handle: string) {
    if (isHandleConnected(handle) || !interactive) return

    addMenuNextStep(handle)
  }

  return (
    <Node.Root>
      <Node.Handle id="left" type="target" position={Position.Left} />
      <Node.ValidationTooltip errors={errors}>
        <Node.Box
          className="min-w-[215px]"
          error={errors.length > 0}
          validationState={state}
          isHighlighted={isHighlighted}
        >
          <Node.Header className="h-7 bg-[#E5FCFA] text-[#00897A]">
            <Node.Icon icon={Condition} className="size-4" />
            {t('title')}
          </Node.Header>
          <Node.Scrollable>
            <Node.Content>
              {step?.input?.statements && step.input.mode ? (
                <button
                  type="button"
                  onClick={() => {
                    if (interactive) void openSetupConditionalDrawer({ stepId: id })
                  }}
                  className="w-full text-left"
                >
                  <ConditionalNodeDataRender
                    mode={step.input.mode}
                    statements={step.input.statements}
                  />
                </button>
              ) : (
                <Node.Action
                  onClick={() => {
                    if (interactive) void openSetupConditionalDrawer({ stepId: id })
                  }}
                >
                  <Node.ActionTitle>{t('emptyState')}</Node.ActionTitle>
                </Node.Action>
              )}
            </Node.Content>
          </Node.Scrollable>
          <Node.Footer
            disabled={trueConnected || !interactive}
            onClick={() => handleAddMenu('true')}
            className="rounded-none"
          >
            <Node.FooterTitle>{t('target.true')}</Node.FooterTitle>
            <Node.Handle
              id={`${step?.id}_true`}
              type="source"
              position={Position.Right}
              className="!bg-green-700"
            />
          </Node.Footer>
          <Node.Footer
            disabled={falseConnected || !interactive}
            onClick={() => handleAddMenu('false')}
            className="border-none"
          >
            <Node.FooterTitle>{t('target.false')}</Node.FooterTitle>
            <Node.Handle
              id={`${step?.id}_false`}
              type="source"
              position={Position.Right}
              className="!bg-red-700"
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
    </Node.Root>
  )
}
