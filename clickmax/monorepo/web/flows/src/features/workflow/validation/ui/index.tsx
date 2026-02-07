import type { ComponentType } from 'react'
import { FlowValidationAction } from '@/entities/workflow/lib/validation/validation-helpers'
import { ConnectWhatsappAction } from '@/features/workflow/validation/ui/connect-whatsapp'

export interface FlowValidationActionProps {
  validationAction: FlowValidationAction
}

const validationActionMap = {
  [FlowValidationAction.ConnectWhatsapp]: ConnectWhatsappAction,
} satisfies Record<FlowValidationAction, ComponentType>

export function ValidationAction({ validationAction }: FlowValidationActionProps) {
  const Action = validationActionMap[validationAction]

  return <Action />
}
