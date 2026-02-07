import type { SequenceStep } from '@clickmax/flows-sdk'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { NodeProps } from 'reactflow'
import { Position, useReactFlow } from 'reactflow'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import { isSendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import type { SequenceInnerStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useAddMenuNextStep } from '@/entities/workflow/model/hooks/use-add-menu-node'
import { useFlowStepValidation, useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowDefaultData, useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { Node } from '@/entities/workflow/ui/node'
import { openSetupSequenceDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { Copy, Telegram, Trash, Whatsapp } from '@/shared/ui/icons'
import { SequenceNodeSteps } from './sequence-node-steps'

interface EmptyStateProps {
  nodeId: string
}

function EmptyState({ nodeId }: EmptyStateProps) {
  const { t } = useTranslation(undefined, { keyPrefix: 'nodes.sequence' })
  return (
    <Node.Action onClick={() => void openSetupSequenceDrawer({ stepId: nodeId })}>
      <p className="text-[10px] text-gray-500">{t('emptyState')}</p>
    </Node.Action>
  )
}

export function SequenceNode({ id }: NodeProps) {
  const { deleteElements } = useReactFlow()
  const { duplicateStep, updateSequenceSender } = useWorkflowStep()
  const { interactive } = useFlowInteractivity()
  const { getStepById, getStepListById } = useWorkflowStep()

  const sequenceStep = getStepById<SequenceStep>(id)
  const metadata = getStepMetadata(sequenceStep)
  const innerStepIds = sequenceStep?.input?.stepIds || []
  const innerSteps = getStepListById(innerStepIds) as SequenceInnerStep[]

  const { addMenuNextStep, isHandleConnected } = useAddMenuNextStep(id)

  const connected = isHandleConnected('right')
  const nextStepDisabled = connected || !interactive

  const { errors, isHighlighted, state } = useFlowStepValidation(id)

  const isTelegram = metadata?.type === 'telegram'

  const { data: senderData } = useFlowDefaultData(
    isTelegram ? 'telegramBotId' : 'whatsappInstanceId',
  )

  useEffect(() => {
    if (!senderData.attributes.locked || !senderData.value) return

    updateSequenceSender(id, senderData.value)
  }, [senderData])

  function handleAddMenu() {
    if (nextStepDisabled) return

    addMenuNextStep('right')
  }

  if (!sequenceStep) return null

  const isLastStepButton = isSendButtonMessageStep(innerSteps.at(-1))

  return (
    <Node.Root>
      <Node.ValidationTooltip errors={errors}>
        <Node.Box
          className="w-[215px]"
          error={errors.length > 0}
          isHighlighted={isHighlighted}
          validationState={state}
        >
          <Node.Header className="h-[42px]">
            <Node.Icon icon={metadata?.type === 'telegram' ? Telegram : Whatsapp} />
            {metadata?.type === 'telegram' ? 'Telegram' : 'Whatsapp'}
          </Node.Header>
          <Node.Content>
            <SequenceNodeSteps
              steps={innerSteps}
              sequenceStepId={sequenceStep.id}
              interactive={interactive}
            />

            {innerSteps.length <= 0 && <EmptyState nodeId={id} />}
          </Node.Content>
          {!isLastStepButton ? (
            <Node.Footer disabled={nextStepDisabled} onClick={handleAddMenu}>
              <Node.FooterTitle />
              <Node.Handle
                id={`${sequenceStep.id}_right`}
                type="source"
                position={Position.Right}
              />
            </Node.Footer>
          ) : null}
        </Node.Box>
      </Node.ValidationTooltip>
      {interactive && (
        <Node.Options>
          <Node.Option action="delete" onClick={() => deleteElements({ nodes: [{ id }] })}>
            <Node.Icon icon={Trash} />
          </Node.Option>
          <Node.Option>
            <Node.Icon icon={Copy} onClick={() => duplicateStep(sequenceStep)} />
          </Node.Option>
        </Node.Options>
      )}
      <Node.Handle id={sequenceStep.id} type="target" position={Position.Left} />
    </Node.Root>
  )
}
