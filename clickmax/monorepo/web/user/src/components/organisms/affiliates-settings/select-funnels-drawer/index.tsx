import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useGetFunnelsForSelectionQuery } from '@/services/affiliates/use-affiliates-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetSubtitle } from '@/shared/ui/sheet'
import {
  affiliationSettingsActions,
  affiliationSettingsStore,
} from '@/store/ducks/affiliation-settings'

export const SelectFunnelsDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('SelectFunnelsDrawer', {
    returnObjects: true,
  })

  const { selected } = useSnapshot(affiliationSettingsStore)

  const [selectedFunnels, setSelectedFunnels] = useState(selected.funnels)

  const { projectId } = useRouterHook()

  const { data: funnels } = useGetFunnelsForSelectionQuery(projectId)

  const handleClean = () => {
    setSelectedFunnels([])
  }

  interface Funnel {
    id: string
    name: string
    pagesQuantity: number
  }

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked) {
      setSelectedFunnels(funnels?.funnels.map((i: Funnel) => i.id) || [])
    } else {
      handleClean()
    }
  }

  interface FunnelItem {
    id: string
    name: string
    pagesQuantity: number
  }

  const handleSelectItem = (item: FunnelItem, checked: string | boolean) => {
    if (checked) {
      setSelectedFunnels((prev) => [...prev, item.id])
    } else {
      setSelectedFunnels((prev) => prev.filter((i) => i !== item.id))
    }
  }

  const handleConfirmSelection = () => {
    affiliationSettingsActions.addManySelected('funnels', [...selectedFunnels])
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
                {funnels?.funnels?.length} {t.pages}{' '}
              </p>
            </span>
          </div>

          <hr />

          <div className="flex w-full items-center justify-between">
            <div className="flex items-center">
              <Checkbox
                checked={selectedFunnels?.length === funnels?.funnels?.length}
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
            {funnels?.funnels?.map((item) => (
              <div
                key={item?.id}
                className="flex min-h-[122px] w-full items-center justify-between rounded-lg bg-[#F8F9FA] p-2"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedFunnels?.some((i) => i === item?.id)}
                      onCheckedChange={(checked) => handleSelectItem(item, checked)}
                    />
                    <div className="flex flex-col gap-1">
                      <p className="font-semibold text-black-charcoal text-xs uppercase">
                        {t.funnelTitle}
                      </p>
                      <p className="max-w-[90%] font-medium text-gray-800 text-xs">{item?.name}</p>
                    </div>
                  </div>
                </div>
                {item?.pagesQuantity > 0 && (
                  <span className="rounded-md bg-gray-100 px-1.5 py-0.5">
                    <p className="font-medium text-black-base text-xs capitalize">
                      {item?.pagesQuantity} {t.pages}{' '}
                    </p>
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
        <SheetFooter
          className={cn(
            'absolute bottom-6 w-full items-center justify-center gap-2 bg-select-page-gradient pt-16 sm:flex-col',
          )}
        >
          <Button size="large" onClick={handleConfirmSelection}>
            {t.select} {selectedFunnels?.length} {t.funnels}
          </Button>
          <Button size="large" variant="outlined" onClick={close}>
            {t.cancel}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
})
