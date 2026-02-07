import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { listsActions, listsStore } from '@/store/ducks/lists'

export default function OrganizeGraphicsDrawer() {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Lists.Body.OrganizeGraphics', {
    returnObjects: true,
  })

  const {
    filters: { graphicsColumns },
  } = useSnapshot(listsStore)

  const graphicsBaseColumns = ['list', 'utm', 'hot', 'spam', 'cold', 'bounces']

  const handleClose = () => {
    close()
  }

  const handleApplyChanges = () => {
    handleClose()
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="right" className="flex h-full flex-col sm:max-w-[470px]">
        <SheetHeader>
          <SheetTitle>{t.title}</SheetTitle>
        </SheetHeader>
        <div>
          <h3 className="mt-10 mb-6 font-semibold">{t.show}</h3>
          <div className="grid grid-cols-2 gap-4">
            {graphicsBaseColumns?.map((option) => (
              <div key={option}>
                <Checkbox
                  label={t[option as keyof typeof t]}
                  checked={graphicsColumns.includes(option)}
                  labelClass="text-sm text-black-base font-medium"
                  checkboxClass="w-5 h-5"
                  onCheckedChange={(isChecked) => {
                    if (isChecked) {
                      listsActions.setGraphicsColumns('graphicsColumns', option)
                      return
                    }

                    listsActions.removeGraphicsColumns('graphicsColumns', option)
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mt-auto flex justify-center">
          <Button variant="solid" className="max-w-[286px]" onClick={handleApplyChanges}>
            {t.apply}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
