import type { SendEmailMessageStep, Step } from '@clickmax/flows-sdk'
import { useTranslation } from 'react-i18next'
import { Handle, type NodeProps, Position, useReactFlow } from 'reactflow'
import { emailStepHasContent } from '@/entities/workflow/lib/step-helpers/send-message'
import { useAddMenuNextStep } from '@/entities/workflow/model/hooks/use-add-menu-node'
import { useFlowStepValidation, useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Node } from '@/entities/workflow/ui/node'
import { openSetupEmailDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { Copy, Mail, Trash } from '@/shared/ui/icons'
import { EmailNodeSteps } from './email-node-steps'

interface EmptyStateProps {
  stepId: string
  interactive: boolean
}

function EmptyState({ stepId, interactive }: EmptyStateProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.email' })

  return (
    <Node.Action
      onClick={() => {
        if (interactive) void openSetupEmailDrawer({ stepId })
      }}
    >
      <p className="text-[10px] text-gray-500">{t('emptyState')}</p>
    </Node.Action>
  )
}

export function EmailNode({ id }: NodeProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.email' })
  const { deleteElements } = useReactFlow()
  const { getStepById, duplicateStep } = useWorkflowStep()
  const step = getStepById<SendEmailMessageStep>(id)
  const { interactive } = useFlowInteractivity()
  const hasContent = emailStepHasContent(step)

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
          className="w-[215px] transition-all"
          error={errors.length > 0}
          isHighlighted={isHighlighted}
          validationState={state}
        >
          <Node.Header className="h-[42px]">
            <Node.Icon icon={Mail} className="size-5" />
            {t('title')}
          </Node.Header>
          <Node.Scrollable>
            <Node.Content>
              {hasContent ? (
                <EmailNodeSteps step={step} interactive={interactive} />
              ) : (
                <EmptyState stepId={id} interactive={interactive} />
              )}
            </Node.Content>
          </Node.Scrollable>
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
      <Handle
        type="target"
        position={Position.Left}
        className="!-right-[5px] !top-5 !size-px !bg-gray-300"
      />
    </Node.Root>
  )
}
