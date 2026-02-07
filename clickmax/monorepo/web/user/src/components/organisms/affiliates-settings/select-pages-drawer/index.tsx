import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useGetPagesForSelectionQuery } from '@/services/affiliates/use-affiliates-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetSubtitle } from '@/shared/ui/sheet'
import {
  affiliationSettingsActions,
  affiliationSettingsStore,
} from '@/store/ducks/affiliation-settings'

export const SelectPagesDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('SelectPagesDrawer', {
    returnObjects: true,
  })
  const t2 = translations('PageTypes', {
    returnObjects: true,
  })

  const { selected } = useSnapshot(affiliationSettingsStore)

  const [selectedPages, setSelectedPages] = useState(selected.pages)

  const { projectId } = useRouterHook()

  const { data: pages } = useGetPagesForSelectionQuery(projectId)

  const handleClean = () => {
    setSelectedPages([])
  }

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked) {
      setSelectedPages(pages?.pages.map((i) => i.id) || [])
    } else {
      handleClean()
    }
  }

  interface PageItem {
    id: string
    name: string
  }

  const handleSelectItem = (item: PageItem, checked: string | boolean) => {
    if (checked) {
      setSelectedPages((prev) => [...prev, item.id])
    } else {
      setSelectedPages((prev) => prev.filter((i) => i !== item.id))
    }
  }

  const handleConfirmSelection = () => {
    affiliationSettingsActions.addManySelected('pages', [...selectedPages])
    close()
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="right" className="flex h-full flex-col pr-12 sm:max-w-[490px]">
        <div className="flex w-full flex-col gap-10">
          <div className="flex w-full items-center justify-between">
            <SheetHeader className="gap-1">
              <SheetSubtitle>{t.title}</SheetSubtitle>
            </SheetHeader>
            <span className="rounded-md border border-[#D0D5DD] px-1.5 py-0.5">
              <p className="font-medium text-black-base text-xs capitalize">
                {pages?.pages?.length} {t.pages}
              </p>
            </span>
          </div>

          <hr />

          <div className="flex w-full items-center justify-between">
            <div className="flex items-center">
              <Checkbox
                checked={selectedPages?.length === pages?.pages?.length}
                onCheckedChange={handleSelectAll}
              />
              <p className="font-semibold text-black-base text-sm">{t.selectAll}</p>
            </div>
            <button
              type="button"
              onClick={handleClean}
              className="font-semibold text-black-base text-xs"
            >
              {t.clean}
            </button>
          </div>

          <div className="hidden-scroll flex max-h-[600px] w-full flex-col gap-4 overflow-auto pb-16">
            {pages?.pages?.map((item) => (
              <div
                key={item?.id}
                className="flex w-full items-center justify-between rounded-lg bg-[#F8F9FA] p-2"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedPages?.some((i) => i === item?.id)}
                      onCheckedChange={(checked) => handleSelectItem(item, checked)}
                    />
                    <div className="flex flex-col gap-1">
                      <p className="font-semibold text-black-charcoal text-xs uppercase">
                        {t2[item?.type as keyof typeof t2]}
                      </p>
                      <p className="max-w-[90%] truncate font-medium text-gray-800 text-xs">
                        {item?.name}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <SheetFooter
          className={cn(
            'absolute bottom-6 w-full items-center justify-center gap-2 bg-select-page-gradient pt-16 sm:flex-col',
          )}
        >
          <Button className="min-w-[286px] px-6 py-4" onClick={handleConfirmSelection}>
            {t.select} {selectedPages?.length} {t.pages}
          </Button>
          <Button size="large" variant="outlined" onClick={close}>
            {t.cancel}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
})
