import type { ActionStep, Step } from '@clickmax/flows-sdk'
import { useTranslation } from 'react-i18next'
import type { NodeProps } from 'reactflow'
import { Position, useReactFlow } from 'reactflow'
import { useAddMenuNextStep } from '@/entities/workflow/model/hooks/use-add-menu-node'
import { useFlowStepValidation, useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Node } from '@/entities/workflow/ui/node'
import {
  openAddContactActionDrawer,
  openAddTagActionDrawer,
  openRemoveContactActionDrawer,
  openRemoveTagActionDrawer,
  openSetupActionDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { Copy, Thunder, Trash } from '@/shared/ui/icons'
import { ActionNodeSteps } from './action-node-steps'

export function ActionNode({ id }: NodeProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.action' })

  const { getStepById, duplicateStep } = useWorkflowStep()
  const step = getStepById<ActionStep>(id)
  const { deleteElements } = useReactFlow()
  const { interactive } = useFlowInteractivity()
  const { errors, isHighlighted, state } = useFlowStepValidation(id)
  const { addMenuNextStep, connected } = useAddMenuNextStep(id)

  const nextStepDisabled = connected || !interactive

  function handleAddMenu() {
    if (nextStepDisabled) return

    addMenuNextStep()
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
          <Node.Header className="h-7 bg-[#FFF7D9] text-[#8E6F00]">
            <Node.Icon icon={Thunder} className="size-4" />
            {t('title')}
          </Node.Header>
          <Node.Content>
            {!step?.action ? (
              <Node.Action
                onClick={() => {
                  if (interactive) void openSetupActionDrawer({ stepId: id })
                }}
              >
                <p className="text-[10px] text-gray-500">{t('emptyState')}</p>
              </Node.Action>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!interactive) return
                  void openSetupActionDrawer({ stepId: id })
                  setTimeout(() => {
                    switch (step.action) {
                      case 'addContactToList':
                        void openAddContactActionDrawer({
                          stepId: id,
                        })
                        break
                      case 'removeContactFromList':
                        void openRemoveContactActionDrawer({
                          stepId: id,
                        })
                        break
                      case 'addTag':
                        void openAddTagActionDrawer({ stepId: id })
                        break
                      case 'removeTag':
                        void openRemoveTagActionDrawer({ stepId: id })
                        break
                    }
                  }, 100)
                }}
                className="flex w-full"
              >
                <ActionNodeSteps steps={step as ActionStep} />
              </button>
            )}
          </Node.Content>
          <Node.Footer disabled={nextStepDisabled} onClick={handleAddMenu}>
            <Node.FooterTitle />
            <Node.Handle id="right" type="source" position={Position.Right} />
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
