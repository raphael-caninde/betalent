import type { FlowsWithStepsSchema, Step } from '@clickmax/flows-sdk'
import type {
  GetAllocatedWhatsAppInstances2xxItem,
  SafeTelegramBotSchema,
} from '@clickmax/hermes-sdk'
import type { QueryClient } from '@tanstack/react-query'
import type { FlowMetadata } from '@/entities/workflow/lib/metadata/metadata-helpers'
import { isSendMessageStep } from '@/entities/workflow/lib/step-helpers/send-message'
import { getSequenceStepType, isSequenceStep } from '@/entities/workflow/lib/step-helpers/sequence'
import type { Dictionary } from '@/shared/lib/i18n/dictionary'

export interface FlowValidation {
  errors: WorkflowError[]
  state: FlowValidationState
  context: IValidationContext & { $$valtioSnapshot: IValidationContext }
}

type AsyncFunctionMap<T extends object> = {
  [K in keyof T]: () => Promise<T[K]>
}

interface ValidationContextMethodsMap {
  getWhatsappAllocations: GetAllocatedWhatsAppInstances2xxItem[]
  getTelegramBots: SafeTelegramBotSchema[]
}

export interface IValidationContext extends AsyncFunctionMap<ValidationContextMethodsMap> {
  queryClient: QueryClient
  flow: FlowsWithStepsSchema
  metadata: FlowMetadata
}

export enum FlowValidationState {
  Valid = 0,
  Update = 1,
  Invalid = 2,
}

export enum FlowValidationMode {
  Save = 1,
  Active = 2,
  Debug = 4,
}

/** Defines the type of error to be displayed on the validation popover */
export type WorkflowStepErrorType =
  | 'email'
  | 'delay'
  | 'trigger'
  | 'conditional'
  | 'action'
  | 'telegram'
  | 'whatsapp'
  | 'connection'
  | 'collect'
  | 'invoke'
  | 'debug'
  | 'timeout'

export enum FlowValidationAction {
  ConnectWhatsapp = 1,
}

export interface WorkflowStepError {
  stepId: string
  code: ValidationMessageCode
  type?: WorkflowStepErrorType
  priority: number
  action?: FlowValidationAction
}

export interface WorkflowError {
  stepId: string
  stepErrors: WorkflowStepError[]
}

export type ValidationMessageDictionary = Dictionary['validation']['messages']
export type ValidationMessageCode = TerminalKeysOf<ValidationMessageDictionary>

const isNotEmptyText = (text?: string) => Boolean(text?.trim())

function getStepErrorType(step: OptionalStep<Step>) {
  if (isSequenceStep(step)) return getSequenceStepType(step)

  if (isSendMessageStep(step)) return step?.input?.type

  return step.type
}

export { getSequenceStepType, getStepErrorType, isNotEmptyText }
