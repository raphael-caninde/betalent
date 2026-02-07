import { useTranslation } from 'react-i18next'
import { FlowValidationMode } from '@/entities/workflow/lib/validation/validation-helpers'
import { useActivateWorkflowMutation } from '@/entities/workflow/model/hooks/use-activate-workflow-mutation'
import { useWorkflowValidation } from '@/entities/workflow/model/local-workflow'
import { Checkmark } from '@/shared/ui/icons'
import type { FlowMenuActionsProps } from '@/widgets/header/actions'

export function ActivateFlowMenuButton({ flow, onClose }: FlowMenuActionsProps) {
  const tHeaderActionMenu = useTranslation().t('header.actions.menu')

  const { mutateAsync: activateWorkflow, isPending } = useActivateWorkflowMutation()

  const { actions } = useWorkflowValidation()

  async function activateFlow() {
    const result = await actions.validateWorkflow(FlowValidationMode.Active)

    if (!result) return

    await activateWorkflow(flow.id)
    onClose()
  }

  return (
    <button
      type="button"
      className="flex w-full items-center gap-2"
      disabled={isPending}
      onClick={() => void activateFlow()}
    >
      <Checkmark className="*:!stroke-black-base size-4" />
      {tHeaderActionMenu.activate}
    </button>
  )
}
