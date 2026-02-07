import type { SequenceStep, Step } from '@clickmax/flows-sdk'
import type { XYPosition } from 'reactflow'
import * as uuid from 'uuid'
import { newNodePosition } from '@/entities/workflow/lib/position/position-helpers'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useFlowDefaultDataValues } from '@/entities/workflow/model/meta-workflow'
import { openSelectTriggerChannelDrawer } from '@/features/workflow/drawers/lib/open-workflow-drawers'

interface UseAddNewNodeProps {
  id?: string
  isDrawerNode?: boolean
}

export function useAddNewNode({ id, isDrawerNode = false }: UseAddNewNodeProps) {
  const {
    snapshot: { edges, nodes },
  } = useBuilder()
  const {
    addActionStep,
    addSequenceStep,
    addEmailStep,
    addInvokeStep,
    addDelayStep,
    addConditionalStep,
    updateStepTarget,
  } = useWorkflowStep()
  const { emailSenderData } = useFlowDefaultDataValues()

  async function addNewNode(stepType: Step['type'], position: XYPosition) {
    switch (stepType) {
      case 'action':
        return addActionStep({ meta: { position } }).id
      case 'delay':
        return addDelayStep({
          meta: { position, data: { timeUnity: 'minutes' } },
        }).id
      case 'sequence': {
        const sequenceStep = await openSelectTriggerChannelDrawer({
          stepId: '',
          onResolveFunc: (value, type) =>
            addSequenceStep({
              meta: { position, data: { type, botId: value as string } },
              input: { stepIds: [] },
            }),
        })

        return (sequenceStep as SequenceStep).id
      }
      case 'conditional': {
        const newStep = addConditionalStep({
          input: { mode: 'AND', statements: undefined },
          meta: { position },
          target: { true: undefined, false: undefined },
        })

        return newStep.id
      }
      case 'send_message': {
        const emailSenderSignatureId = emailSenderData?.senderSignatureId || uuid.NIL

        const newStep = addEmailStep({
          meta: { position },
          input: {
            type: 'email',
            emailSenderSignatureId,
            message: { type: 'html' },
          },
        })

        return newStep.id
      }
      case 'invoke':
        return addInvokeStep({ meta: { position } }).id
    }

    return undefined
  }

  function getPosition(targetKey?: string) {
    const fromNode = nodes.find((node) => node.id === id)

    if (!fromNode) throw new Error('FromNode not found')

    return newNodePosition(fromNode.position, isDrawerNode, targetKey)
  }

  async function handleAddNewNode(
    stepType: Step['type'],
    targetKey?: string,
    newPosition?: XYPosition,
  ) {
    const position = newPosition ?? getPosition(targetKey)
    const newStepId = await addNewNode(stepType, position)

    if (!newStepId) throw new Error('Undefined Step')

    if (nodes.length === 1 && edges.length === 0 && isDrawerNode) {
      return updateStepTarget(id || '', newStepId)
    }

    if (isDrawerNode) return updateStepTarget(id || '', newStepId, targetKey)

    const edge = edges.find((e) => e.target === id)

    if (!edge) throw new Error('Edge not found')

    updateStepTarget(edge.sourceHandle || edge.source, newStepId)
  }

  return { handleAddNewNode }
}
