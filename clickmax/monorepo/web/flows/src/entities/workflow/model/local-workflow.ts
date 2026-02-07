import type {
  ActionStep,
  CollectStep,
  ConditionalStepSchema,
  DelayStep,
  SendEmailMessageStep,
  SendMessageButton,
  SendMessageStep,
  SequenceStep,
  Step,
  TimeoutStep,
  TriggerStep,
  TriggerStepEvent,
} from '@clickmax/flows-sdk'
import { cloneDeep } from 'lodash'
import { useMemo } from 'react'
import type { Connection, NodeChange } from 'reactflow'
import { v4 as uuid } from 'uuid'
import { proxy, ref, useSnapshot } from 'valtio'
import { isCollectStep } from '@/entities/workflow/lib/step-helpers/collect'
import { isConditionalStep } from '@/entities/workflow/lib/step-helpers/conditional'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import type { SendButtonMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import {
  cleanSendButtonMessageTarget,
  filterSendButtonMessageTarget,
  getButtonMessageStepTarget,
  getMessageButtonById,
  isSendButtonMessageStep,
  isSendMessageStep,
} from '@/entities/workflow/lib/step-helpers/send-message'
import { isEmailMessageStep } from '@/entities/workflow/lib/step-helpers/send-message/email'
import type { SequenceStepMetadata } from '@/entities/workflow/lib/step-helpers/sequence'
import {
  getSequenceStep as _getSequenceStep,
  isSequenceStep,
  type SequenceSendMessageStep,
} from '@/entities/workflow/lib/step-helpers/sequence'
import { isTimeoutStep, TIMEOUT_VERSION } from '@/entities/workflow/lib/step-helpers/timeout'
import {
  isCheckoutEventTriggerStep,
  isEventTriggerStep,
  isLeadEventTriggerStep,
  isTagEventTriggerStep,
  isTransactionCheckoutEventStep,
  normalizeTriggerTagId,
  saveEventTriggerStep,
} from '@/entities/workflow/lib/step-helpers/trigger'
import { isStepLatestVersion } from '@/entities/workflow/lib/step-helpers/version'
import { validateWorkflow } from '@/entities/workflow/lib/validation/validate-workflow'
import type {
  FlowValidation,
  IValidationContext,
  WorkflowStepError,
} from '@/entities/workflow/lib/validation/validation-helpers'
import {
  FlowValidationMode,
  FlowValidationState,
  getSequenceStepType,
} from '@/entities/workflow/lib/validation/validation-helpers'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import { arrayMove } from '@/shared/lib/array-move'
import { getHTMLContent, parseHTML } from '@/shared/lib/dom-helpers'
import { findButtonsInDOM, findImagesInDOM } from '@/shared/lib/email-builder-helpers'
import { isValidUuid } from '@/shared/lib/uuid-helpers'
import type {
  CreateActionStep,
  CreateCollectStep,
  CreateConditionalStep,
  CreateDelayStep,
  CreateInvokeStep,
  CreateSendMessageStep,
  CreateSequenceStep,
  CreateTimeoutStep,
  CreateTriggerStep,
} from '../lib/workflow-factory'
import {
  createActionStep,
  createCollectStep,
  createConditionalStep,
  createDelayStep,
  createInvokeStep,
  createSendMessageStep,
  createSequenceStep,
  createTimeoutStep,
  createTriggerStep,
  mergeStep,
  mergeStepLeafArray,
} from '../lib/workflow-factory'
import type { EmailStepButton, ProcessStepsParams, Workflow } from '../lib/workflow-helpers'
import {
  getStepById as _getStepById,
  getStepListById as _getStepListById,
  updateEmailStepContent as _updateEmailStepContent,
  getSequenceNext,
  getStepsByTarget,
  linkSequenceInnerSteps,
  removeTargetFromStep,
} from '../lib/workflow-helpers'

const store = proxy<Workflow>({
  id: '',
  projectSlug: '',
  processStepsParams: { projectId: '', ownerId: '' },
  steps: [createTriggerStep({ meta: { position: { x: 0, y: 0 } } })],
})

function setProcessStepsParams(params: Partial<ProcessStepsParams>) {
  store.processStepsParams = { ...store.processStepsParams, ...params }
}

const validationStore = proxy<FlowValidation>({
  errors: [],
  state: FlowValidationState.Valid,
  context: null!,
})

function updateStep<T extends Step>(
  stepId: string,
  data: DeepPartial<Omit<T, 'id' | 'type'>>,
  reset?: boolean,
) {
  const step = _getStepById<T>(stepId, store.steps)
  if (!step) throw new Error('Step not found')
  const mergedStep = mergeStep(step, data, reset)
  const stepIndex = store.steps.findIndex((s) => s.id === stepId)
  store.steps[stepIndex] = mergedStep
  return mergedStep
}

function updateStepReplaceArrays<T extends Step>(
  stepId: string,
  data: DeepPartial<Omit<T, 'id' | 'type'>>,
  reset?: boolean,
) {
  const step = _getStepById<T>(stepId, store.steps)
  if (!step) throw new Error('Step not found')
  const mergedStep = mergeStepLeafArray(step, data, reset)
  const stepIndex = store.steps.findIndex((s) => s.id === stepId)
  store.steps[stepIndex] = mergedStep
  return mergedStep
}

function processSequenceStepOnLoad(
  step: OptionalStep<SequenceStep>,
  allSteps: Array<OptionalStep<Step>>,
) {
  const next = getSequenceNext(step, allSteps)

  step.meta ??= {}
  step.meta.data ??= {}

  const data = getStepMetadata(step) as SequenceStepMetadata
  data.next = next

  return mergeStep(step, { meta: { data: { next } } })
}

function processTimeoutStepOnLoad(step: OptionalStep<TimeoutStep>) {
  if (isStepLatestVersion(step)) return step as Step

  if (step.target) {
    const timeoutTargetTrue = step.target.true
    step.target.true = step.target.false
    step.target.false = timeoutTargetTrue
  }

  step.meta ??= { hide: true }

  const data = getStepMetadata(step) ?? { time: 1, timeMode: 'minutes' }
  data.version = TIMEOUT_VERSION

  step.meta.data = data

  return step as Step
}

function processSendMessageStepOnLoad(step: OptionalStep<SendMessageStep>) {
  if (step.input?.target) step.input.target.timeoutId = undefined

  return step as Step
}

function processEmailStepOnLoad(step: OptionalStep<SendEmailMessageStep>) {
  if (!step?.input?.message?.content) return step as Step

  const preHeaderRegex =
    /<(div) style="display:none !important;\s*visibility:hidden;\s*mso-hide:all;\s*font-size:1px;\s*color:#ffffff;\s*line-height:1px;\s*max-height:0px;\s*max-width:0px;\s*opacity:0;\s*overflow:hidden;">([\s\S]*?)<\/\1>/i
  const match = step.input.message.content.match(preHeaderRegex)
  if (match) {
    step.meta ??= {}
    step.meta.data = { ...(step.meta.data as Record<string, unknown>), emailHeader: match[2] }
    step.input.message.content = step.input.message.content.replace(preHeaderRegex, '')
  }

  return step as Step
}

function processEmailStepOnSave(step: OptionalStep<SendEmailMessageStep>) {
  if (!step?.input?.message?.content) return step as Step

  let html = step.input.message.content
  const preHeader = (step.meta?.data as Record<string, unknown>)?.emailHeader
  const preHeaderRegex =
    /<(div) style="display:none !important;\s*visibility:hidden;\s*mso-hide:all;\s*font-size:1px;\s*color:#ffffff;\s*line-height:1px;\s*max-height:0px;\s*max-width:0px;\s*opacity:0;\s*overflow:hidden;">([\s\S]*?)<\/\1>/i
  html = html.replace(preHeaderRegex, '')
  if (preHeader) {
    html = `<div style="display:none !important; visibility:hidden; mso-hide:all; font-size:1px; color:#ffffff; line-height:1px; max-height:0px; max-width:0px; opacity:0; overflow:hidden;">${preHeader}</div>${html}`
  }
  const dom = parseHTML(html)

  for (const btn of findButtonsInDOM(dom)) {
    btn.href = btn.dataset.href ?? ''
  }

  for (const img of findImagesInDOM(dom)) {
    img.style.display = 'block'
  }

  const content = getHTMLContent(dom)

  return mergeStep(step, { input: { message: { content } } })
}

function processTriggerEventStepOnSave(
  step: OptionalStep<TriggerStepEvent>,
  params: ProcessStepsParams,
) {
  const { projectId, ownerId } = params

  if (isTagEventTriggerStep(step))
    return saveEventTriggerStep(step, {
      tagId: normalizeTriggerTagId(step.triggerEventMatch?.tagId),
    })

  if (isLeadEventTriggerStep(step))
    return saveEventTriggerStep(
      step,
      { ownerId, projectId, pageId: step.triggerEventMatch?.pageId },
      { funnelId: getStepMetadata(step)?.funnelId },
    )

  if (isCheckoutEventTriggerStep(step))
    return saveEventTriggerStep(
      step,
      {
        ownerId,
        projectId,
        offerId: step.triggerEventMatch?.offerId,
        type: isTransactionCheckoutEventStep(step) ? step.triggerEventMatch?.type : undefined,
      },
      { productId: getStepMetadata(step)?.productId },
    )

  return step as TriggerStepEvent
}

function processConditionalEventStepOnSave(step: OptionalStep<ConditionalStepSchema>) {
  return mergeStep<ConditionalStepSchema>(
    step,
    { input: step.input, target: step.target ?? {} },
    true,
  )
}

const BotInputKey = {
  telegram: 'telegramBotId',
  whatsapp: 'whatsappInstanceAllocationId',
} as const

function updateStepTarget(stepId: string, targetId: string, targetKey?: string) {
  let stepIdParsed: string
  let sourceHandle = targetKey
  const underlineIndex = stepId.indexOf('_')

  if (underlineIndex > 0) {
    stepIdParsed = stepId.slice(0, underlineIndex)
    sourceHandle = stepId.slice(underlineIndex + 1)
  } else stepIdParsed = stepId

  const stepToUpdate = store.steps.find((s) => s.id === stepIdParsed)

  if (!stepToUpdate) throw new Error('Step not found')

  if (isSequenceStep(stepToUpdate)) {
    const stepIds = stepToUpdate.input?.stepIds || []
    const hasChildren = stepIds.length > 0

    updateStep(stepIdParsed, {
      target: hasChildren ? stepIds[0] : targetId,
      meta: { data: { next: targetId } },
    })

    if (stepIds.length > 0) {
      const lastStepId = stepIds[stepIds.length - 1]!
      const lastStep = store.steps.find((s) => s.id === lastStepId)

      if (isCollectStep(lastStep)) {
        updateStep(lastStepId, { target: { true: targetId } })
        return
      }

      if (isSendButtonMessageStep(lastStep)) {
        updateStep(lastStepId, { target: { default: targetId } })
        return
      }

      updateStep(lastStepId, { target: targetId })
      return
    }

    return
  }

  if (isCollectStep(stepToUpdate)) {
    updateStep(stepIdParsed, { target: { false: targetId } })
    return
  }

  if (isTimeoutStep(stepToUpdate)) {
    updateStep(stepIdParsed, { target: { true: targetId } })
    return
  }

  if (
    isSendButtonMessageStep(stepToUpdate) &&
    sourceHandle &&
    getMessageButtonById(sourceHandle, stepToUpdate)
  ) {
    updateStep(stepIdParsed, { target: { [sourceHandle]: targetId } })
    return
  }

  if (isConditionalStep(stepToUpdate)) {
    let target = 'false'

    if (stepId.includes('false')) {
      target = 'false'
    }

    if (stepId.includes('true')) {
      target = 'true'
    }

    const updatedTarget = { [targetKey ?? target]: targetId }

    updateStep(stepIdParsed, { target: updatedTarget })
    return
  }

  updateStep(stepIdParsed, { target: targetId })
}

export function useWorkflowStep() {
  const { steps, projectSlug } = useSnapshot(store)

  function getProjectSlug() {
    return projectSlug
  }

  function getStepById<T extends Step>(id: string) {
    return _getStepById<T>(id, steps as OptionalStep<Step>[])
  }

  function getStepListById<T extends Step>(ids: string[]) {
    return _getStepListById<T>(ids, steps as OptionalStep<Step>[])
  }

  function addActionStep(step: CreateActionStep): OptionalStep<ActionStep> {
    const newStep = createActionStep(step)
    store.steps.push(newStep)
    return newStep
  }

  function addMessageStep(
    step: CreateSendMessageStep,
    sequenceId: string,
  ): OptionalStep<SendMessageStep> {
    const newStep = createSendMessageStep({
      ...step,
      meta: { ...step.meta, hide: true },
    })
    store.steps.push(newStep)
    updateSequenceStepIds(sequenceId, newStep.id)
    linkSequenceInnerSteps(store.steps, sequenceId)
    return newStep
  }

  function removeMessageStep(stepId: string, sequenceId: string): boolean {
    const sequenceStep = _getStepById<SequenceStep>(sequenceId, store.steps)
    if (sequenceStep?.input?.stepIds) {
      const filteredSequenceStep = sequenceStep.input.stepIds.filter((id) => id !== stepId)
      sequenceStep.input.stepIds = filteredSequenceStep
      store.steps = store.steps.filter((step) => step.id !== stepId)
    }
    linkSequenceInnerSteps(store.steps, sequenceId)
    return true
  }

  function removeCollectStep(stepId: string, sequenceId: string, messageStepId?: string): boolean {
    const sequenceStep = _getStepById<SequenceStep>(sequenceId, store.steps)
    const messageStep = messageStepId
      ? _getStepById<SequenceSendMessageStep>(messageStepId, store.steps)
      : undefined

    if (sequenceStep?.input?.stepIds) {
      const filteredSequenceStep = sequenceStep.input.stepIds.filter((id) => id !== stepId)
      sequenceStep.input.stepIds = filteredSequenceStep
      store.steps = store.steps.filter((step) => step.id !== stepId)
    }

    if (messageStep?.input?.target) messageStep.input.target.collectId = undefined

    linkSequenceInnerSteps(store.steps, sequenceId)
    return true
  }

  function removeTimeoutStep(stepId: string, sequenceId: string): boolean {
    const sequenceStep = _getStepById<SequenceStep>(sequenceId, store.steps)

    if (sequenceStep?.input?.stepIds) {
      const filteredSequenceStep = sequenceStep.input.stepIds.filter((id) => id !== stepId)
      sequenceStep.input.stepIds = filteredSequenceStep
      store.steps = store.steps.filter((step) => step.id !== stepId)
    }

    linkSequenceInnerSteps(store.steps, sequenceId)
    return true
  }

  function updateSequenceStepIds(sequenceId: string, newStepId: string) {
    const sequenceStep = _getStepById<SequenceStep>(sequenceId, store.steps)
    const stepIds = sequenceStep?.input?.stepIds ?? []
    const lastStep = _getStepById(stepIds.at(-1) ?? '', store.steps)

    if (isSendButtonMessageStep(lastStep)) stepIds.splice(-1, 0, newStepId)
    else stepIds.push(newStepId)

    updateSequenceStep(sequenceId, { input: { stepIds } })
  }

  function updateSendMessageStep(stepId: string, data: CreateSendMessageStep): SendMessageStep {
    return updateStepReplaceArrays<SendMessageStep>(stepId, data)
  }

  function updateSendMessageStepButtons(stepId: string, buttons: SendMessageButton[]) {
    const step = _getStepById<SendButtonMessageStep>(stepId, store.steps)

    if (!step) throw new Error('SendMessage step not found')

    if (!step.input?.message) return

    const isButtonMessage = buttons.length > 0
    const target = getButtonMessageStepTarget(step)

    step.input.callback = isButtonMessage || undefined
    step.input.message.type = isButtonMessage ? 'button' : 'text'
    step.input.message.buttons = buttons
    step.target = isButtonMessage ? cleanSendButtonMessageTarget(buttons, target) : target.default
  }

  function removeSendMessageButtonTarget(stepId: string, buttonId: string) {
    const step = _getStepById<SendButtonMessageStep>(stepId, store.steps)

    if (!step) throw new Error('SendMessage step not found')

    const button = getMessageButtonById(buttonId, step)

    if (!button || !step.target) return

    step.target = filterSendButtonMessageTarget(
      step.target,
      ([targetKey]) => targetKey !== buttonId,
    )
  }

  function updateActionStep(stepId: string, data: CreateActionStep): ActionStep {
    return updateStepReplaceArrays<ActionStep>(stepId, data)
  }

  function addCollectStep(step: CreateCollectStep, sequenceId: string): CollectStep {
    const newStep = createCollectStep(step)
    store.steps.push(newStep)
    updateSequenceStepIds(sequenceId, newStep.id)
    linkSequenceInnerSteps(store.steps, sequenceId)
    return newStep
  }

  function updateCollectStep(stepId: string, data: CreateCollectStep): CollectStep {
    return updateStep<CollectStep>(stepId, data)
  }

  function addDelayStep(step: CreateDelayStep, sequenceId?: string): DelayStep {
    const newStep = createDelayStep(step)
    store.steps.push(newStep)

    if (sequenceId) updateSequenceStepIds(sequenceId, newStep.id)

    return newStep
  }

  function addConditionalStep(step: CreateConditionalStep): OptionalStep<ConditionalStepSchema> {
    const newStep = createConditionalStep(step)
    store.steps.push(newStep)
    return newStep
  }

  function updateConditionalStep(
    stepId: string,
    data: CreateConditionalStep,
  ): ConditionalStepSchema {
    return updateStepReplaceArrays<ConditionalStepSchema>(stepId, data)
  }

  function addTimeoutStepInSequence(
    step: CreateTimeoutStep,
    sequenceId: string,
    messageId: string,
  ): TimeoutStep {
    const newStep = createTimeoutStep(step)
    store.steps.push(newStep)

    if (!sequenceId || !messageId) return newStep

    const messageStep = _getStepById<SendMessageStep>(messageId, store.steps)
    const sequenceStep = _getStepById<SequenceStep>(sequenceId, store.steps)

    if (sequenceStep?.input?.stepIds && messageStep?.input?.target?.collectId) {
      const array = sequenceStep.input.stepIds
      const collectIdx = array.indexOf(messageStep.input.target.collectId)

      array.splice(collectIdx, 0, newStep.id)
    }

    linkSequenceInnerSteps(store.steps, sequenceId)

    return newStep
  }

  function updateDelayStep(stepId: string, data: CreateDelayStep): DelayStep {
    return updateStep<DelayStep>(stepId, data)
  }

  function updateTimeoutStep(stepId: string, data: CreateTimeoutStep): TimeoutStep {
    return updateStep<TimeoutStep>(stepId, data)
  }

  function addSequenceStep(step: CreateSequenceStep): Step {
    const newStep = createSequenceStep(step)
    store.steps.push(newStep)
    return newStep
  }

  function updateSequenceStep(stepId: string, data: CreateSequenceStep): Step {
    return updateStepReplaceArrays<Step>(stepId, data)
  }

  function addEmailStep(step: CreateSendMessageStep): Step {
    const newStep = createSendMessageStep(step)
    store.steps.push(newStep)
    return newStep
  }

  function updateEmailStep(stepId: string, data: CreateSendMessageStep): Step {
    return updateStep<Step>(stepId, data)
  }

  function updateEmailStepContent(stepId: string, content: string, buttons: EmailStepButton[]) {
    _updateEmailStepContent(stepId, store.steps as Step[], content, buttons)
  }

  function addInvokeStep(step: CreateInvokeStep): Step {
    const newStep = createInvokeStep(step)
    store.steps.push(newStep)
    return newStep
  }

  function updateInvokeStep(stepId: string, data: CreateInvokeStep): Step {
    return updateStep<Step>(stepId, data)
  }

  function updateTriggerStep(stepId: string, data: CreateTriggerStep, reset?: boolean) {
    return updateStepReplaceArrays<TriggerStep>(stepId, data, reset)
  }

  function moveSequenceInnerSteps(
    sequenceId: string,
    fromIndex: number,
    toIndex: number,
    quantity: number,
  ) {
    const sequenceStep = _getStepById<SequenceStep>(sequenceId, store.steps)

    if (sequenceStep?.input?.stepIds) {
      const array = sequenceStep.input.stepIds
      const newArray = arrayMove(array, fromIndex, toIndex, quantity)
      sequenceStep.input.stepIds = newArray
    }

    return linkSequenceInnerSteps(store.steps, sequenceId)
  }

  function duplicateStep(step: OptionalStep<Step>) {
    const newStep = cloneDeep(step)
    newStep.id = uuid()
    newStep.target = undefined
    newStep.meta!.position = {
      x: newStep.meta!.position!.x! + 200,
      y: newStep.meta!.position!.y! + 200,
    }

    if (isSequenceStep(newStep)) {
      const stepIds = newStep.input?.stepIds || []
      const newStepIds = stepIds.map((id) => {
        const newId = uuid()
        const subStep = store.steps.find((s) => s.id === id)
        if (subStep) {
          const newSubStep = cloneDeep(subStep)
          newSubStep.id = newId
          newSubStep.target = undefined
          store.steps.push(newSubStep)
          return newId
        }
        return id
      })

      if (newStep.input) newStep.input.stepIds = newStepIds

      const metadata = getStepMetadata(newStep)

      if (metadata?.next) metadata.next = undefined
    } else if (isConditionalStep(newStep)) {
      newStep.target = {}
    }

    store.steps.push(newStep)

    if (isSequenceStep(newStep)) {
      linkSequenceInnerSteps(store.steps, newStep.id)
    }

    return newStep
  }

  function getTimeoutStepInSequenceStep(sequenceId: string, collectId: string) {
    const sequenceStep = getStepById<SequenceStep>(sequenceId)
    const sequenceStepListId = sequenceStep?.input?.stepIds ?? []

    if (!sequenceStepListId?.length) return

    const innerSteps = getStepListById(sequenceStepListId)
    const collectIdx = innerSteps.findIndex((step) => step.id === collectId)

    if (collectIdx < 2) return

    const collectStep = innerSteps[collectIdx]
    const timeoutStep = innerSteps[collectIdx - 1]
    const messageStep = innerSteps[collectIdx - 2]

    if (
      isCollectStep(collectStep) &&
      isTimeoutStep(timeoutStep) &&
      isSendMessageStep(messageStep)
    ) {
      return timeoutStep
    }

    return
  }

  function processStepsOnLoad(_steps: Step[]): Step[] {
    return _steps.map((step) => {
      if (isSequenceStep(step)) return processSequenceStepOnLoad(step, _steps)

      if (isTimeoutStep(step)) return processTimeoutStepOnLoad(step)

      if (isSendMessageStep(step) && !isEmailMessageStep(step))
        return processSendMessageStepOnLoad(step)

      if (isEmailMessageStep(step)) return processEmailStepOnLoad(step)

      return step
    })
  }

  function processStepsOnSave(): Step[] {
    return store.steps.map((step) => {
      if (isEmailMessageStep(step)) return processEmailStepOnSave(step)

      if (isEventTriggerStep(step))
        return processTriggerEventStepOnSave(step, store.processStepsParams)

      if (isConditionalStep(step)) return processConditionalEventStepOnSave(step)

      return step as Step
    })
  }

  function updateSequenceSender(stepId: string, botId: string) {
    const step = _getStepById<SequenceStep>(stepId, store.steps)

    if (!step) throw new Error('Sequence Step not found')

    updateSequenceStep(stepId, { meta: { data: { botId } } })

    const inputType = getSequenceStepType(step)

    if (!step.input?.stepIds?.length || !inputType) return

    const inputKey = BotInputKey[inputType]

    for (const inputStepId of step.input.stepIds) {
      const _stepId = _getStepById(inputStepId, store.steps)

      if (!isSendMessageStep(_stepId)) {
        continue
      }

      updateSendMessageStep(_stepId.id, { input: { [inputKey]: botId } })
    }
  }

  function getSequenceStep(stepId: string) {
    return _getSequenceStep(stepId, store.steps)
  }

  return {
    getStepById,
    getStepListById,
    getProjectSlug,
    addActionStep,
    addCollectStep,
    addMessageStep,
    addDelayStep,
    addTimeoutStepInSequence,
    addSequenceStep,
    addConditionalStep,
    addEmailStep,
    addInvokeStep,
    updateInvokeStep,
    updateEmailStep,
    updateActionStep,
    updateCollectStep,
    updateDelayStep,
    updateTimeoutStep,
    updateSequenceStep,
    updateStepTarget,
    updateTriggerStep,
    updateSendMessageStep,
    updateSendMessageStepButtons,
    removeSendMessageButtonTarget,
    moveSequenceInnerSteps,
    updateConditionalStep,
    removeMessageStep,
    removeCollectStep,
    removeTimeoutStep,
    duplicateStep,
    getTimeoutStepInSequenceStep,
    processStepsOnLoad,
    processStepsOnSave,
    updateEmailStepContent,
    updateSequenceSender,
    setProcessStepsParams,
    getSequenceStep,
  }
}

export function useLocalWorkflow() {
  const snapshot = useSnapshot(store)

  function setFlowId(id: string) {
    store.id = id
  }

  function setProjectSlug(projectSlug: string) {
    store.projectSlug = projectSlug
  }

  function onNodesChange(changes: NodeChange[]) {
    for (const change of changes) {
      if (!('id' in change)) continue
      const step = store.steps.find((s) => s.id === change.id)
      if (!step) continue
      switch (change.type) {
        case 'position': {
          if (!change.position) continue

          step.meta = {
            ...step.meta,
            position: { x: change.position.x, y: change.position.y },
          }
          break
        }
        case 'remove': {
          const stepIndex = store.steps.findIndex((s) => s.id === change.id)
          store.steps.splice(stepIndex, 1)

          if (isSequenceStep(step)) {
            store.steps = store.steps.filter(
              (stepItem) => !step.input?.stepIds?.includes(stepItem.id) && stepItem.id !== step.id,
            )
          }

          const relatedSteps = getStepsByTarget(step.id, store.steps)

          if (!relatedSteps.length) break

          for (const relatedStep of relatedSteps) {
            removeTargetFromStep(step.id, relatedStep, store.steps)
          }

          break
        }
      }
    }
  }

  function onEdgeConnect(connection: Connection) {
    const { source, sourceHandle, target } = connection

    const useHandle = sourceHandle && sourceHandle.indexOf('_') > 0
    const from = useHandle || isValidUuid(sourceHandle) ? sourceHandle : source

    if (!from || !target) return

    updateStepTarget(from, target)
  }

  return {
    store,
    snapshot,
    onNodesChange,
    onEdgeConnect,
    setFlowId,
    setProjectSlug,
    setProcessStepsParams,
  }
}

const validationActions = {
  setValidationContext: (context: IValidationContext) => {
    validationStore.context = ref(context)
  },
  validateWorkflow: async (mode: FlowValidationMode) => {
    if (!validationStore.context) throw new Error('Validation Context not set')

    const errors = await validateWorkflow(mode, store.steps as Step[], validationStore.context)

    validationStore.errors = errors
    const isValid = errors.length === 0

    if (isValid) {
      validationStore.state = FlowValidationState.Valid
      return true
    }

    if (mode > FlowValidationMode.Save) validationStore.state = FlowValidationState.Invalid
    else validationStore.state = FlowValidationState.Update

    return false
  },
  setValidationState: (state: FlowValidationState) => {
    validationStore.state = state
  },
}

export function useWorkflowValidation() {
  const snapshot = useSnapshot(validationStore)

  return { store: validationStore, snapshot, actions: validationActions }
}

export function useFlowStepValidation(stepId: string) {
  const { errors, state } = useSnapshot(validationStore)
  const { snapshot } = useBuilder()

  const stepErrors = useMemo(() => {
    return (errors.find((e) => e.stepId === stepId)?.stepErrors as WorkflowStepError[]) ?? []
  }, [errors, stepId])

  return {
    state,
    errors: stepErrors,
    isHighlighted: snapshot.highlightNodes.includes(stepId),
  }
}
