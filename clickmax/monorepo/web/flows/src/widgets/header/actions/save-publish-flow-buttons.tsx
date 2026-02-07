import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { useGetUserQuery } from '@/entities/user/model/use-get-profile-query'
import { workflowRepository } from '@/entities/workflow/api/workflow-repository'
import { FlowValidationMode } from '@/entities/workflow/lib/validation/validation-helpers'
import { getStartStepId } from '@/entities/workflow/lib/workflow-helpers'
import { useActivateWorkflowMutation } from '@/entities/workflow/model/hooks/use-activate-workflow-mutation'
import { useEditWorkflowMutation } from '@/entities/workflow/model/hooks/use-edit-workflow-mutation'
import { useWorkflowStep, useWorkflowValidation } from '@/entities/workflow/model/local-workflow'
import { queryClient } from '@/shared/lib/query-client'
import type { FlowActionsProps } from '@/widgets/header/actions'

export function SavePublishFlowButtons({ flow }: FlowActionsProps) {
  const tHeaderActions = useTranslation().t('header.actions')
  const flowId = flow.id

  const { data } = useGetUserQuery()
  const { useMakeFlowTemplate } = workflowRepository

  const { isPending: pendingMakeTemplate, mutateAsync: makeFlowTemplate } = useMakeFlowTemplate()
  const { mutateAsync: editWorkflow, isPending: isEditFlowPending } = useEditWorkflowMutation()
  const { mutate: activateWorkflow, isPending: isActivateFlowPending } =
    useActivateWorkflowMutation()

  const { processStepsOnSave } = useWorkflowStep()
  const { actions } = useWorkflowValidation()

  async function saveFlow() {
    const steps = processStepsOnSave()

    await editWorkflow({
      flowId,
      body: { startStepId: getStartStepId(steps), steps },
    })
  }

  async function saveDraft() {
    const result = await actions.validateWorkflow(FlowValidationMode.Save)

    if (!result) return

    await saveFlow()
  }

  async function activateFlow() {
    const result = await actions.validateWorkflow(FlowValidationMode.Active)

    if (!result) return

    await saveFlow()
    if (data?.profile.template)
      return await makeFlowTemplate(
        { flowId: flow.id },
        { onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['get-workflow'] }) },
      )
    if (!data?.profile.template) return activateWorkflow(flowId)
  }

  async function publishFlow() {
    const result = await actions.validateWorkflow(FlowValidationMode.Active)

    if (!result) return

    await saveFlow()
    await makeFlowTemplate(
      { flowId: flow.id },
      { onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['get-workflow'] }) },
    )
  }

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        className="max-w-[150px]"
        isLoading={isEditFlowPending}
        onClick={() => void saveDraft()}
      >
        {tHeaderActions.saveDraft}
      </Button>
      {!data?.profile.template && (
        <Button
          size="small"
          className="max-w-[150px]"
          isLoading={isActivateFlowPending}
          onClick={() => void activateFlow()}
        >
          {tHeaderActions.activate}
        </Button>
      )}
      {data?.profile.template && (
        <Button
          size="small"
          className="max-w-[150px]"
          isLoading={pendingMakeTemplate}
          onClick={() => void publishFlow()}
        >
          {tHeaderActions.publish}
        </Button>
      )}
    </>
  )
}
