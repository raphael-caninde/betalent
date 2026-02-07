import NiceModal from '@ebay/nice-modal-react'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader } from '@/shared/ui/sheet'

export const DetailsDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent
        side="right"
        className="flex h-full min-w-[900px] flex-col items-start justify-start rounded-none bg-[#fff]"
      >
        <SheetHeader className="w-full gap-2 border-gray-300 border-b pb-6 text-[32px]">
          Teste
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
})
