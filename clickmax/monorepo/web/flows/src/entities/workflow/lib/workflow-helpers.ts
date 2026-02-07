import type {
  CollectStep,
  FlowsWithStepsSchema,
  SendEmailMessageStep,
  SequenceStep,
  Step,
  StepMeta,
  TimeoutStep,
} from '@clickmax/flows-sdk'
import type { Edge, Node } from 'reactflow'
import { isCollectStep } from '@/entities/workflow/lib/step-helpers/collect'
import { isConditionalStep } from '@/entities/workflow/lib/step-helpers/conditional'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import {
  getMessageButtonTarget,
  isSendButtonMessageStep,
} from '@/entities/workflow/lib/step-helpers/send-message'
import { isEmailMessageStep } from '@/entities/workflow/lib/step-helpers/send-message/email'
import type { SequenceInnerStep } from '@/entities/workflow/lib/step-helpers/sequence'
import {
  getSequenceStep,
  getSequenceStepFromLastStepId,
  isCollectOrTimeoutStep,
  isSequenceStep,
  isTelegramSequenceStep,
  isWhatsappSequenceStep,
  setSequenceInnerStepTarget,
} from '@/entities/workflow/lib/step-helpers/sequence'
import { isTimeoutStep } from '@/entities/workflow/lib/step-helpers/timeout'
import {
  isTelegramChannelStep,
  isTriggerStep,
  isWhatsappChannelStep,
} from '@/entities/workflow/lib/step-helpers/trigger'

export interface Workflow {
  id: string
  projectSlug: string
  processStepsParams: ProcessStepsParams
  steps: OptionalStep<Step>[]
}

export interface ProcessStepsParams {
  ownerId: string
  projectId: string
}

export function stepToNode(step: OptionalStep<Step>): Node | undefined {
  if (step.meta?.hide) return undefined
  if (!step.id) throw new Error('Step id is required')
  if (!step.meta?.position) throw new Error('Step position is required')
  return {
    id: step.id,
    position: { x: step.meta.position.x || 0, y: step.meta.position.y || 0 },
    data: step.meta.data || {},
    type: step.type,
    hidden: step.meta.hide,
  }
}

function generateEdgeId(from: string, to: string) {
  return `${from}-to-${to}`
}

export function getStepsByTarget(
  targetId: string,
  steps: OptionalStep<Step>[],
): Array<OptionalStep<Step>> {
  return steps.filter((step) => {
    if (isSendButtonMessageStep(step)) {
      for (const btn of step.input.message.buttons) {
        const target = getMessageButtonTarget(btn.id, step)

        if (target === targetId) return true
      }
    }

    if (typeof step.target === 'string') {
      return step.target === targetId
    }

    if (typeof step.target === 'object') {
      return Object.values(step.target).includes(targetId)
    }

    return false
  })
}

function removeTargetFromCollectOrTimeoutStep(
  targetId: string,
  step: OptionalStep<CollectStep> | OptionalStep<TimeoutStep>,
) {
  step.target = {
    false: step.target?.false === targetId ? undefined : step.target?.false,
    true: step.target?.true === targetId ? undefined : step.target?.true,
  }
}

function removeTargetFromSequenceStep(
  targetId: string,
  step: OptionalStep<SequenceStep>,
  steps: OptionalStep<Step>[],
) {
  const stepMetadata = getStepMetadata(step)

  if (stepMetadata) stepMetadata.next = undefined

  const stepIds = step.input?.stepIds || []
  const hasChildren = stepIds.length > 0

  if (!hasChildren) {
    step.target = undefined
    return
  }

  const lastStepId = stepIds[stepIds.length - 1]!
  const lastStep = getStepById(lastStepId, steps)

  if (!lastStep) return

  if (isCollectOrTimeoutStep(lastStep))
    return removeTargetFromCollectOrTimeoutStep(targetId, lastStep)

  if (typeof lastStep.target === 'object') return removeTargetFromObject(targetId, lastStep)

  lastStep.target = undefined
}

function removeTargetFromObject(targetId: string, step: OptionalStep<Step>) {
  if (typeof step.target === 'object') {
    const entries = Object.entries(step.target)
    for (const [key, value] of entries) {
      if (value === targetId) {
        const _key = key as 'true' | 'false'
        delete step.target[_key]
        return
      }
    }
  }
}

export function removeTargetFromStep(
  targetId: string,
  step: OptionalStep<Step>,
  steps: OptionalStep<Step>[],
) {
  const sequenceStep = getSequenceStepFromLastStepId(step.id, steps)

  if (sequenceStep) return removeTargetFromSequenceStep(targetId, sequenceStep, steps)

  if (isSequenceStep(step)) return removeTargetFromSequenceStep(targetId, step, steps)

  if (isCollectOrTimeoutStep(step)) return removeTargetFromCollectOrTimeoutStep(targetId, step)

  if (typeof step.target === 'string') {
    step.target = undefined
    return
  }

  removeTargetFromObject(targetId, step)
}

export function getStepById<T extends Step>(id: string, steps: OptionalStep<Step>[]) {
  return steps.find((s) => s.id === id) as OptionalStep<T> | undefined
}

export function getStepListById<T extends Step>(idList: string[], steps: OptionalStep<Step>[]) {
  return idList.map((id) => getStepById(id, steps)).filter((s) => !!s) as OptionalStep<T>[]
}

export function getNodeFromStepTarget(target: StepMeta, nodes: Node[]) {
  if (typeof target === 'string') {
    return nodes.find((node) => node.id === target)
  }
  if (typeof target === 'object') {
    const entries = Object.entries(target)
    for (const [key, value] of entries) {
      if (['true', 'false', 'next'].includes(key)) {
        return nodes.find((node) => node.id === value)
      }
    }
  }
  return undefined
}

export function stepsToEdges(steps: OptionalStep<Step>[]) {
  const edges: Edge[] = []
  for (const step of steps) {
    if (isSequenceStep(step)) {
      const stepIds = step.input?.stepIds || []
      const sourceHandle = `${step.id}_right`

      if (stepIds.length > 0) {
        const lastStepId = stepIds[stepIds.length - 1]!
        const lastStep = getStepById<SequenceInnerStep>(lastStepId, steps)

        if (!lastStep) continue

        if (isCollectStep(lastStep)) {
          if (lastStep.target?.true) {
            edges.push({
              id: generateEdgeId(step.id, lastStep.target?.true),
              source: step.id,
              sourceHandle,
              target: lastStep.target?.true || '',
            })
          }

          continue
        }

        if (isSendButtonMessageStep(lastStep)) {
          if (lastStep.target?.default) {
            edges.push({
              id: generateEdgeId(step.id, lastStep.target.default),
              source: step.id,
              sourceHandle,
              target: lastStep.target.default,
            })
          }

          continue
        }

        if (typeof lastStep.target === 'string') {
          edges.push({
            id: generateEdgeId(step.id, lastStep?.target),
            source: step.id,
            sourceHandle,
            target: lastStep.target,
          })
        }

        continue
      }

      if (step.target) {
        edges.push({
          id: generateEdgeId(step.id, step.target),
          source: step.id,
          sourceHandle,
          target: step.target,
        })
      }
      continue
    }

    if (isConditionalStep(step)) {
      if (step.target?.true) {
        const sourceHandle = `${step.id}_true`
        edges.push({
          id: generateEdgeId(sourceHandle, step.target.true),
          sourceHandle,
          source: step.id,
          target: step.target.true,
        })
      }

      if (step.target?.false) {
        const sourceHandle = `${step.id}_false`
        edges.push({
          id: generateEdgeId(sourceHandle, step.target.false),
          sourceHandle,
          source: step.id,
          target: step.target.false,
        })
      }
      continue
    }

    if (isCollectOrTimeoutStep(step)) {
      const parent = getSequenceStep(step.id, steps)
      const target = isCollectStep(step) ? step.target?.false : step.target?.true

      if (target && parent) {
        edges.push({
          id: generateEdgeId(step.id, target),
          source: parent.id,
          sourceHandle: step.id,
          target,
        })
      }
      continue
    }

    if (isSendButtonMessageStep(step)) {
      for (const button of step.input.message.buttons) {
        const parent = getSequenceStep(step.id, steps)
        const target = getMessageButtonTarget(button.id, step)

        if (target && parent) {
          const sourceHandle = `${step.id}_${button.id}`
          edges.push({
            id: generateEdgeId(sourceHandle, target),
            sourceHandle,
            source: parent.id,
            target,
          })
        }
      }
    }

    if (typeof step.target === 'string') {
      edges.push({
        id: generateEdgeId(step.id, step.target),
        source: step.id,
        target: step.target,
      })
      continue
    }

    if (typeof step.target === 'object') {
      const entries = Object.entries(step.target)
      for (const [key, value] of entries) {
        if (['true', 'false'].includes(key))
          edges.push({
            id: generateEdgeId(step.id, value as string),
            source: step.id,
            target: value as string,
          })
      }
    }
  }
  return edges
}

/**
 * it links the steps of a sequence in the order they are in the input.stepIds, so you may need to sort it first
 *
 * @param allSteps all steps of the workflow
 */
export function linkSequenceInnerSteps(allSteps: OptionalStep<Step>[], sequenceId: string) {
  const sequenceStep = getStepById<SequenceStep>(sequenceId, allSteps)

  if (!sequenceStep) throw new Error('Sequence step not found')

  const stepIds = sequenceStep.input?.stepIds ?? []
  const stepsToLink = getStepListById<SequenceInnerStep>(stepIds, allSteps)

  const stepMetadata = getStepMetadata(sequenceStep)
  const stepNext = stepMetadata?.next

  if (!stepsToLink.length) {
    sequenceStep.target = stepNext
    return []
  }

  sequenceStep.target = stepsToLink[0]!.id
  stepsToLink.forEach((subStep, index) => {
    const localNextStep = stepsToLink[index + 1]?.id ?? stepNext

    setSequenceInnerStepTarget(subStep, localNextStep!)
  })

  return stepsToLink
}

export function getSequenceNext(
  step: OptionalStep<SequenceStep>,
  allSteps: Array<OptionalStep<Step>>,
) {
  const stepIds = step.input?.stepIds

  if (!stepIds?.length) return step.target

  const lastStepId = stepIds.at(-1) ?? ''
  const lastStep = getStepById<SequenceInnerStep>(lastStepId, allSteps)

  if (isCollectStep(lastStep)) return lastStep.target?.true
  if (isTimeoutStep(lastStep)) return lastStep.target?.false
  if (isSendButtonMessageStep(lastStep)) return undefined
  return lastStep?.target as string
}

export interface EmailStepButton {
  label: string
  href: string
}

export function updateEmailStepContent(
  stepId: string,
  allSteps: Step[],
  content: string,
  buttons: EmailStepButton[],
) {
  const step = getStepById<SendEmailMessageStep>(stepId, allSteps)

  if (!step) throw new Error('Email step not found')

  const emailStep = step as SendEmailMessageStep

  const preHeader = (emailStep.meta?.data as Record<string, unknown>)?.emailHeader
  const preHeaderDiv = preHeader
    ? `<div style="display:none !important; visibility:hidden; mso-hide:all; font-size:1px; color:#ffffff; line-height:1px; max-height:0px; max-width:0px; opacity:0; overflow:hidden;">${preHeader}</div>`
    : ''
  const preHeaderRegex =
    /<(div) style="display:none !important;\s*visibility:hidden;\s*mso-hide:all;\s*font-size:1px;\s*color:#ffffff;\s*line-height:1px;\s*max-height:0px;\s*max-width:0px;\s*opacity:0;\s*overflow:hidden;">([\s\S]*?)<\/\1>/i
  const cleanedContent = content.replace(preHeaderRegex, '')
  const updatedContent =
    preHeaderDiv + cleanedContent.replaceAll(/data-href="([^"]*)"/g, 'data-href="$1" href="$1"')
  emailStep.input.message.content = updatedContent

  const data = { ...(emailStep.meta?.data as Record<string, unknown>), buttons }
  const stepMeta: StepMeta = { ...emailStep.meta, data }

  emailStep.meta = stepMeta
}

export type FlowMode = FlowsWithStepsSchema['mode'] | 'shared'

export function getTelegramTriggerBotId(step: Step): string {
  if (isTelegramChannelStep(step)) return step.triggerEventMatch.telegramBotId ?? ''

  return ''
}

export function getWhatsappTriggerInstanceId(step: Step): string {
  if (isWhatsappChannelStep(step)) return step.triggerEventMatch.instanceAllocationId ?? ''

  return ''
}

export function getTelegramSequenceBotId(step?: OptionalStep<Step>): string {
  if (isTelegramSequenceStep(step)) return getStepMetadata(step)?.botId ?? ''

  return ''
}

export function getWhatsappSequenceInstanceId(step?: OptionalStep<Step>): string {
  if (isWhatsappSequenceStep(step)) return getStepMetadata(step)?.botId ?? ''

  return ''
}

export function getEmailSenderSignatureId(step: Step): string {
  if (isEmailMessageStep(step)) return step.input.emailSenderSignatureId

  return ''
}

export function getStartStepId(steps: Step[]) {
  return steps.find((step) => isTriggerStep(step))?.id
}

export function isFlowLocked(flow: Pick<FlowsWithStepsSchema, 'modeMeta'>) {
  return !!flow.modeMeta?.locked
}

export function getFlowLostChat(flow: Pick<FlowsWithStepsSchema, 'modeMeta'>) {
  return flow.modeMeta?.lostChat
}
