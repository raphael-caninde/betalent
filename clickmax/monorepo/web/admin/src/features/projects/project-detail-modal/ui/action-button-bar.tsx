import { Button } from '@clickmax/ui/button'
import { useUpdateProjectMutation } from '@/entities/projects/model/use-update-project-mutation'
import type { StatusType } from '@/entities/workflow/moderation-workflow'
import { useModeration } from '@/entities/workflow/moderation-workflow'

import { closeProjectDetailDrawer } from '@/features/lib/open-workflow-drawers'
import { queryClient } from '@/shared/api/query-client'

interface ActionButtonBarProps {
  changeStep: (step: string) => void
  id: string
}

export const ActionButtonBar = ({ changeStep, id }: ActionButtonBarProps) => {
  const { mutateAsync: updateProject } = useUpdateProjectMutation()

  const {
    actions: { changeStatus },
  } = useModeration()

  const recusedProject = (status: StatusType) => {
    changeStatus(status)
    changeStep('moderation-project-blocked-refused')
  }

  const analyzeProject = async (status: StatusType, step: string) => {
    if (id) {
      const response = await updateProject({
        id,
        updateProjectBody: { status },
      })

      if (response) {
        void queryClient.invalidateQueries({
          queryKey: ['list-projects'],
        })

        if (status === 'pending') {
          closeProjectDetailDrawer()
        }

        if (status !== 'pending') {
          changeStep(step)
        }
      }
    }
  }

  return (
    <div className="w-full">
      <div className="flex w-full justify-around">
        <Button
          variant="ghost"
          className="min-w-[166px] bg-red-800 p-4 text-white"
          onClick={() => recusedProject('refused')}
        >
          Recusar
        </Button>
        <Button
          variant="ghost"
          className="min-w-[166px] bg-black-base p-4 text-white"
          onClick={() => recusedProject('blocked')}
        >
          Enviar feedback
        </Button>
        <Button
          variant="ghost"
          className="min-w-[166px] bg-yellow-800 p-4"
          onClick={() => void analyzeProject('pending', '')}
        >
          Manter em análise
        </Button>
        <Button
          variant="ghost"
          className="min-w-[166px] bg-green-900 p-4"
          onClick={() => void analyzeProject('approved', 'moderation-project-success')}
        >
          Aprovar
        </Button>
      </div>
    </div>
  )
}
