import type { Step } from '@clickmax/flows-sdk'
import type {
  FlowValidationAction,
  IValidationContext,
} from '@/entities/workflow/lib/validation/validation-helpers'
import {
  FlowValidationMode,
  type ValidationMessageCode,
  type WorkflowError,
  type WorkflowStepError,
  type WorkflowStepErrorType,
} from '@/entities/workflow/lib/validation/validation-helpers'

function createWorkflowError(stepId: string, stepErrors: WorkflowStepError[]): WorkflowError {
  return { stepId, stepErrors }
}

export type ValidationOptions = {
  type?: WorkflowStepErrorType
  code?: ValidationMessageCode
  action?: FlowValidationAction
}

export type ValidationResult = boolean | ValidationOptions

export type Validate<S = any> = (
  step: S,
  index: number,
  steps: Step[],
  mode: FlowValidationMode,
  context: IValidationContext,
) => Promise<WorkflowStepError[]>

export type ValidationFn<V extends Validate, Returns = void> = (
  step: Parameters<V>[0],
  index: number,
  steps: Step[],
  mode: FlowValidationMode,
  context: IValidationContext,
) => Returns

export type ValidateWhen<V extends Validate> = ValidationFn<V, boolean>

export type ValidateGetStepId<V extends Validate> = ValidationFn<V, string>

export type ValidatorRule<V extends Validate> = {
  /** If `true`, will not check the next validation rules when this rule is invalid */
  break?: boolean
} & (
  | {
      /** Workflow validation is performed on save (automatically or explicitly) and on publish.
       *
       * Validation rules are emitted on all modes by default.
       * This option controls the minumum mode which the rule emits to.
       */
      mode?: FlowValidationMode
      /** Error code for this validation rule.
       *
       * The error codes are part of the translation key for the error message and bound to them.
       * Defining or altering error codes require defining or altering their keys on the translation dictionary.
       *
       * can be overriden by {@link ValidationOptions.code} if returned from a validation rule.
       */
      code?: ValidationMessageCode
      /** Controls the priority order of the returned error. Higher priority means the error appears first.
       *
       * @default 1
       */
      priority?: number
      action?: FlowValidationAction
      /** The validation function.
       *
       * @returns
       * `true` when valid.
       *
       * `false` or {@link ValidationOptions} when invalid
       */
      validate: ValidationFn<V, ValidationResult | Promise<ValidationResult>>
    }
  | { validator: Validator<V> }
)

export interface ValidatorProps<V extends Validate> {
  /** default {@link WorkflowStepErrorType} for this validator.
   *
   * can be overridden by {@link ValidationOptions.type} if returned from a validation rule
   */
  type?: WorkflowStepErrorType
  /** If defined, validator will only be applied if it returns `true` for this step */
  when?: ValidateWhen<V>
  /** Will break on any descending validation errors
   *
   * can be overridden by {@link ValidatorRule.break}
   */
  breakAny?: boolean
  /** Must be defined on root validator. Returns the reference step id for this step (Step own id by default).
   *
   *  example: SequenceStep id for Telegram and Whatsapp message steps
   *
   * Can be overriden on descending validators.
   */
  getStepId?: ValidateGetStepId<V>
  /**
   * rules include validation rules and nested validators
   */
  rules: ValidatorRule<V>[]
}

export interface Validator<V extends Validate> {
  validate: ValidationFn<V, Promise<WorkflowStepError[]>>
  when?: ValidateWhen<V>
}

const defaultMode = FlowValidationMode.Save

const defaultPriority = 1

function createValidator<V extends Validate>(props: ValidatorProps<V>): Validator<V> {
  const { type: defaultType, rules, when, breakAny, getStepId } = props

  const validate = (async (...p: Parameters<V>) => {
    const [step, index, steps, mode, ctx] = p
    const errors: WorkflowStepError[] = []

    try {
      if (when && !when(step, index, steps, mode, ctx)) return []

      for (const rule of rules) {
        if ('validator' in rule) {
          const { validator } = rule

          if (validator.when && !validator.when(step, index, steps, mode, ctx)) continue

          const innerErrors = await validator.validate(step, index, steps, mode, ctx)

          for (const e of innerErrors) {
            if (!e.stepId && getStepId) e.stepId = getStepId(step, index, steps, mode, ctx)

            if (!e.type && defaultType) e.type = defaultType

            errors.push(e)
          }

          if (rule.break ?? breakAny) break
        } else {
          const result = await Promise.resolve(
            rule.validate(step, index, steps, mode, ctx),
          ).catch<ValidationResult>(() => {
            return { code: 'unexpectedError' }
          })

          if (result === true) continue

          const options: ValidationOptions = typeof result === 'object' ? result : {}

          const stepId = getStepId ? getStepId(step, index, steps, mode, ctx) : ''

          const error = {
            type: options.type ?? defaultType,
            code: options.code ?? rule.code,
            stepId,
            priority: rule.priority ?? defaultPriority,
            action: options.action ?? rule.action,
          }

          const ruleMode = rule.mode ?? defaultMode

          if (ruleMode === FlowValidationMode.Debug) {
            continue
          }

          if (error.code && mode >= ruleMode) errors.push(error as WorkflowStepError)

          if (rule.break ?? breakAny) break
        }
      }

      return errors
    } catch (_err) {
      return errors
    }
  }) as V

  return { validate, when }
}

export { createValidator, createWorkflowError }
