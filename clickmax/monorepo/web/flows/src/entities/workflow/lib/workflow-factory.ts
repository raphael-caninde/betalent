import type {
  ActionStep,
  CollectStep,
  ConditionalStepSchema,
  DelayStep,
  InvokeStep,
  SendMessageStep,
  SequenceStep,
  Step,
  TimeoutStep,
  TriggerStep,
} from '@clickmax/flows-sdk'
import type { DeepMergeLeafURI } from 'deepmerge-ts'
import { deepmerge, deepmergeCustom } from 'deepmerge-ts'
import { v4 as uuidv4 } from 'uuid'

type CustomPartial<T, K extends keyof any> = T extends any ? Partial<Omit<T, K>> : never

export type StepByType<T extends Step['type']> = CustomPartial<Step & { type: T }, 'id' | 'type'>

function create<const T extends Step['type']>(type: T, step: StepByType<T>) {
  return {
    type,
    id: uuidv4(),
    ...step,
  }
}

export function mergeStep<T extends Step>(
  step: OptionalStep<T>,
  data: DeepPartial<Omit<T, 'id' | 'type'>>,
  reset?: boolean,
): T {
  return deepmerge(
    reset
      ? {
          id: step.id,
          meta: {
            ...step.meta,
            data: undefined,
          },
          type: step.type,
          target: step.target,
        }
      : step,
    data,
  ) as T
}

export const deepmergeLeafArray = deepmergeCustom<
  unknown,
  { DeepMergeArraysURI: DeepMergeLeafURI }
>({ mergeArrays: false })

export function mergeStepLeafArray<T extends Step>(
  step: OptionalStep<T>,
  data: DeepPartial<Omit<T, 'id' | 'type'>>,
  reset?: boolean,
): T {
  const baseStep = {
    id: step.id,
    meta: { ...step.meta, data: undefined },
    type: step.type,
    target: step.target,
  }

  return deepmergeLeafArray(reset ? baseStep : step, data) as T
}

export const deepmergeLeaf = deepmergeCustom<
  unknown,
  {
    DeepMergeArraysURI: DeepMergeLeafURI
    DeepMergeRecordsURI: DeepMergeLeafURI
  }
>({
  mergeArrays: false,
  mergeRecords: false,
})

export type CreateActionStep = DeepPartial<StepByType<'action'>>
export function createActionStep(step: CreateActionStep): OptionalStep<ActionStep> {
  //@ts-expect-error - DeepPartial fix
  return create('action', step)
}

export type CreateCollectStep = DeepPartial<StepByType<'collect'>>
export function createCollectStep(step: CreateCollectStep): CollectStep {
  //@ts-expect-error - DeepPartial fix
  return create('collect', step)
}

export type CreateDelayStep = DeepPartial<StepByType<'delay'>>
export function createDelayStep(step: CreateDelayStep): DelayStep {
  //@ts-expect-error - DeepPartial fix
  return create('delay', step)
}

export type CreateTimeoutStep = DeepPartial<StepByType<'timeout'>>
export function createTimeoutStep(step: CreateTimeoutStep): TimeoutStep {
  //@ts-expect-error - DeepPartial fix
  return create('timeout', step)
}

export type CreateSequenceStep = DeepPartial<StepByType<'sequence'>>
export function createSequenceStep(step: CreateSequenceStep): SequenceStep {
  //@ts-expect-error - DeepPartial fix
  return create('sequence', step)
}

export type CreateSendMessageStep = DeepPartial<StepByType<'send_message'>>
export function createSendMessageStep(step: CreateSendMessageStep): SendMessageStep {
  //@ts-expect-error - DeepPartial fix
  return create('send_message', step)
}

export type CreateInvokeStep = DeepPartial<StepByType<'invoke'>>
export function createInvokeStep(step: CreateInvokeStep): InvokeStep {
  //@ts-expect-error - DeepPartial fix
  return create('invoke', step)
}

export type CreateTriggerStep = DeepPartial<StepByType<'trigger'>>
export function createTriggerStep(step: CreateTriggerStep): TriggerStep {
  //@ts-expect-error - DeepPartial fix
  return create('trigger', step)
}

export type CreateConditionalStep = DeepPartial<StepByType<'conditional'>>
export function createConditionalStep(step: CreateConditionalStep): ConditionalStepSchema {
  //@ts-expect-error - DeepPartial fix
  return create('conditional', step)
}
