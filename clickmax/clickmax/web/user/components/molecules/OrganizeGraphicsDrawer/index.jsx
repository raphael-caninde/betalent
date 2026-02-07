'use client'
import { Checkbox } from '@/components/atoms'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { listsActions } from '@/store/ducks/lists'
import { modalActions } from '@/store/ducks/modal'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

export default function OrganizeGraphicsDrawer () {
  const {
    modal: { id },
    lists: { filters: { graphicsColumns } },
  } = useSnapshot(globalStore)

  const t = useTranslations('Lists.Body.OrganizeGraphics')
  const graphicsBaseColumns = ['list', 'utm', 'hot', 'spam', 'cold', 'bounces']

  const handleClose = () => {
    modalActions.close()
  }

  const handleApplyChanges = () => {
    handleClose()
  }

  return (
    <Sheet open={id === Drawers.ORGANIZE_GRAPHICS} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col h-full'>
        <SheetHeader>
          <SheetTitle>{t('title')}</SheetTitle>
        </SheetHeader>
        <div>
        <h3 className='font-semibold mt-10 mb-6'>
           {t('show')}
        </h3>
           <div className='grid grid-cols-2 gap-4'>
              {graphicsBaseColumns?.map(option => (
                <div key={option}>
                  <Checkbox
                  label={t(option)}
                  checked={graphicsColumns.includes(option)}
                  labelClass="text-sm text-black-base font-medium"
                  checkboxClass='w-5 h-5'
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
        <div className='flex justify-center mt-auto'>
          <Button
          variant='solid'
          className='max-w-[286px]'
          onClick={handleApplyChanges}
          >
            {t('apply')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
