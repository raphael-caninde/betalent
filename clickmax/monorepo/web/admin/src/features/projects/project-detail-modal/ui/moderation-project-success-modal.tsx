import { Button } from '@clickmax/ui'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { Success } from '@/shared/ui/icons'
import { SheetContent } from '@/shared/ui/sheet'

interface ModerationProjectSuccessModalProps {
  changeStep: (step: string) => void
}

export const ModerationProjectSuccessModal = ({
  changeStep,
}: ModerationProjectSuccessModalProps) => {
  const {
    snapshot: { projects },
    actions: { nextProject },
  } = useModeration()

  const finishModerationProject = projects.length === 0

  const sendModerationProject = () => {
    if (finishModerationProject) {
      changeStep('moderation-project-finish')
    } else {
      nextProject()
      changeStep('project-information')
    }
  }

  return (
    <SheetContent
      side="right"
      className="flex h-full min-w-[900px] flex-col items-center justify-center rounded-none bg-[#fff] p-0"
    >
      <div className="rounded-full bg-[#66B94C] px-6 py-6">
        <Success width={37} height={33} />
      </div>
      <h1 className="my-8 font-semibold text-[#363940] text-[22px]">
        Moderação realizada com sucesso!
      </h1>
      <div className="flex flex-row gap-4">
        <Button
          variant="outlined"
          className="min-w-[184px] px-6 py-4"
          onClick={() => changeStep('project-information')}
        >
          Voltar
        </Button>
        <Button className="min-w-[184px] px-6 py-4" onClick={() => sendModerationProject()}>
          Moderar próximo projeto
        </Button>
      </div>
    </SheetContent>
  )
}
