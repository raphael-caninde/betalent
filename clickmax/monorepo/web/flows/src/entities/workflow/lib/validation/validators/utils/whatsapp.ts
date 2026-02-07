import type { IValidationContext } from '@/entities/workflow/lib/validation/validation-helpers'
import { getFlowLostChat, isFlowLocked } from '@/entities/workflow/lib/workflow-helpers'

export function isFlowInteractive(ctx: IValidationContext) {
  return ctx.metadata.interactivity.interactive
}

export function isFlowNumberInvalid(ctx: IValidationContext) {
  return isFlowLocked(ctx.flow) && !!getFlowLostChat(ctx.flow)
}
