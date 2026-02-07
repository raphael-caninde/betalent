import type { TriggerStep } from '@clickmax/flows-sdk'
import { useTranslation } from 'react-i18next'
import { type NodeProps, Position } from 'reactflow'
import {
  isBroadcastTriggerStep,
  isEventTriggerStep,
  isTelegramChannelStep,
  isWhatsappChannelStep,
} from '@/entities/workflow/lib/step-helpers/trigger'
import { useAddMenuNextStep } from '@/entities/workflow/model/hooks/use-add-menu-node'
import { useFlowStepValidation, useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowDefaultData, useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Node } from '@/entities/workflow/ui/node'
import {
  openGetTelegramBotLinkDrawer,
  openGetWhatsappInstanceLinkDrawer,
  openSelectTriggerEventDrawer,
  openSelectTriggerListDrawer,
  openSelectTriggerTypeDrawer,
} from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { Clean, Thunder } from '@/shared/ui/icons'
import { TriggerNodeStep } from './trigger-node-step'

export function TriggerNode({ id: stepId }: NodeProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.trigger' })
  const { getStepById, updateTriggerStep } = useWorkflowStep()
  const step = getStepById<TriggerStep>(stepId)
  const { interactive } = useFlowInteractivity()
  const { errors, isHighlighted, state } = useFlowStepValidation(stepId)
  const { unlock: unlockTelegram } = useFlowDefaultData('telegramBotId')
  const { unlock: unlockWhatsapp } = useFlowDefaultData('whatsappInstanceId')

  const { addMenuNextStep, connected } = useAddMenuNextStep(stepId)

  if (!step) return null

  const nextStepDisabled = connected || !interactive

  const drawerHandler = () => {
    if (!interactive) return

    if (isTelegramChannelStep(step) && step.triggerEventMatch?.telegramBotId) {
      return openGetTelegramBotLinkDrawer({
        stepId,
        botId: step.triggerEventMatch.telegramBotId,
      })
    }

    if (isWhatsappChannelStep(step) && step.triggerEventMatch?.instanceAllocationId) {
      return openGetWhatsappInstanceLinkDrawer({
        stepId,
        instanceId: step.triggerEventMatch.instanceAllocationId,
      })
    }

    if (isEventTriggerStep(step)) {
      return openSelectTriggerEventDrawer({ stepId })
    }

    if (isBroadcastTriggerStep(step)) {
      return openSelectTriggerListDrawer({ stepId })
    }

    return openSelectTriggerTypeDrawer({ stepId })
  }

  function handleCleanTriggerStep() {
    updateTriggerStep(stepId, {}, true)

    unlockTelegram()
    unlockWhatsapp()
  }

  function handleAddMenu() {
    if (nextStepDisabled) return

    addMenuNextStep()
  }

  return (
    <Node.Root className="relative flex-col gap-4">
      {interactive && (
        <Node.Wrapper>
          <Node.Title>{t('firstStep')}</Node.Title>
        </Node.Wrapper>
      )}
      <Node.ValidationTooltip errors={errors}>
        <Node.Box
          className="min-w-[215px]"
          error={errors.length > 0}
          validationState={state}
          isHighlighted={isHighlighted}
        >
          <Node.Header className="h-[42px]">
            <Node.Icon icon={Thunder} />
            {t('title')}
          </Node.Header>
          <Node.Content className="space-y-3 pt-0 pb-3">
            {step?.input ? (
              <button
                type="button"
                onClick={() => {
                  void drawerHandler()
                }}
                className="w-full text-left"
              >
                <TriggerNodeStep step={step} />
              </button>
            ) : (
              <Node.Action onClick={() => void openSelectTriggerTypeDrawer({ stepId })}>
                <Node.ActionTitle>{t('emptyState')}</Node.ActionTitle>
              </Node.Action>
            )}
          </Node.Content>
          <Node.Footer disabled={nextStepDisabled} onClick={handleAddMenu}>
            <Node.FooterTitle />
            <Node.Handle id="right" type="source" position={Position.Right} />
          </Node.Footer>
        </Node.Box>
      </Node.ValidationTooltip>
      {step.input && interactive && (
        <Node.Options>
          <Node.Option onClick={handleCleanTriggerStep}>
            <Node.Icon icon={Clean} />
          </Node.Option>
        </Node.Options>
      )}
    </Node.Root>
  )
}
