import { Button } from '@clickmax/ui'
import { useModeration } from '@/entities/workflow/moderation-workflow'
import { Success } from '@/shared/ui/icons'
import { SheetContent } from '@/shared/ui/sheet'

interface ModerationProductSuccessModalProps {
  changeStep: (step: string) => void
}

export const ModerationProductSuccessModal = ({
  changeStep,
}: ModerationProductSuccessModalProps) => {
  const {
    snapshot: { products },
    actions: { nextProduct },
  } = useModeration()

  const finishModerationProduct = products.length === 0

  const sendModerationProduct = () => {
    if (finishModerationProduct) {
      changeStep('moderation-product-finish')
    } else {
      nextProduct()
      changeStep('product-information')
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
          onClick={() => changeStep('product-information')}
        >
          Voltar
        </Button>
        <Button className="min-w-[184px] px-6 py-4" onClick={() => sendModerationProduct()}>
          Moderar próximo produto
        </Button>
      </div>
    </SheetContent>
  )
}
