import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import { Button } from '@clickmax/ui'
import { useCloneWorkflowMutation } from '@/entities/workflow/model/hooks/use-clone-workflow-mutation'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

interface CloneFlowButtonProps {
  flow: FlowsWithStepsSchema
}

export function CloneFlowButton({ flow }: CloneFlowButtonProps) {
  const { t } = useLocalTranslation('header.actions')
  const { mutateAsync, isPending } = useCloneWorkflowMutation()

  async function cloneFlow() {
    await mutateAsync(flow.id)
  }

  return (
    <Button
      size="small"
      className="max-w-[150px]"
      isLoading={isPending}
      onClick={() => void cloneFlow()}
    >
      {t('clone')}
    </Button>
  )
}
