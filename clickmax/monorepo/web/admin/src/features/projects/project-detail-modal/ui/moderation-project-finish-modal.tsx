import { Button } from '@clickmax/ui'
import { closeProjectDetailDrawer } from '@/features/lib/open-workflow-drawers'
import { Ninja } from '@/shared/ui/icons'
import { SheetContent } from '@/shared/ui/sheet'

interface ModerationProjectFinishProps {
  changeStep: (step: string) => void
}

export const ModerationProjectFinishModal = ({ changeStep }: ModerationProjectFinishProps) => {
  const finishSteps = () => {
    closeProjectDetailDrawer()
    changeStep('project-information')
  }

  return (
    <SheetContent
      side="right"
      className="flex h-full min-w-[900px] flex-col items-center justify-center rounded-none bg-white p-0"
    >
      <Ninja />
      <h1 className="mt-1 mb-8 font-semibold text-[#363940] text-[22px]">
        Você validou todos os projetos
      </h1>
      <Button className="min-w-[166px] px-6 py-4" onClick={() => finishSteps()}>
        Fechar
      </Button>
    </SheetContent>
  )
}
