import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { FlowValidationMode } from '@/entities/workflow/lib/validation/validation-helpers'
import { getStartStepId } from '@/entities/workflow/lib/workflow-helpers'
import { useEditWorkflowMutation } from '@/entities/workflow/model/hooks/use-edit-workflow-mutation'
import { useWorkflowStep, useWorkflowValidation } from '@/entities/workflow/model/local-workflow'
import type { FlowActionsProps } from '@/widgets/header/actions'

export function SaveFlowButton({ flow }: FlowActionsProps) {
  const tHeaderActions = useTranslation().t('header.actions')

  const flowId = flow.id

  const { mutateAsync, isPending } = useEditWorkflowMutation()
  const { processStepsOnSave } = useWorkflowStep()
  const { actions } = useWorkflowValidation()

  async function saveFlow() {
    const result = await actions.validateWorkflow(FlowValidationMode.Active)

    if (!result) return

    const steps = processStepsOnSave()

    await mutateAsync({
      flowId,
      body: { startStepId: getStartStepId(steps), steps },
    })
  }

  return (
    <Button
      variant="outlined"
      size="small"
      className="max-w-[150px]"
      isLoading={isPending}
      onClick={() => void saveFlow()}
    >
      {tHeaderActions.saveChanges}
    </Button>
  )
}
