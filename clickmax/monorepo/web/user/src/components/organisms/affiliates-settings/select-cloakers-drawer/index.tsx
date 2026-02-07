import type { GetCloakersForSelectionBody } from '@clickmax/affiliates-sdk'
import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import {
  useGetCloakersForSelectionQuery,
  useGetConfigQuery,
} from '@/services/affiliates/use-affiliates-query'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetSubtitle } from '@/shared/ui/sheet'
import {
  affiliationSettingsActions,
  affiliationSettingsStore,
} from '@/store/ducks/affiliation-settings'

export const SelectCloakersDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('SelectCloakersDrawer', {
    returnObjects: true,
  })

  const { selected } = useSnapshot(affiliationSettingsStore)

  const [selectedCloakers, setSelectedCloakers] = useState(selected.cloakers)

  const { projectId } = useRouterHook()

  const { data: config } = useGetConfigQuery(projectId)
  const { data: cloakers } = useGetCloakersForSelectionQuery(
    projectId,
    config?.config?.pages as GetCloakersForSelectionBody,
  )

  const handleClean = () => {
    setSelectedCloakers([])
  }

  interface Cloaker {
    id: string
    name: string
  }

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked) {
      setSelectedCloakers(cloakers?.cloakers.map((i: Cloaker) => i.id) || [])
    } else {
      handleClean()
    }
  }

  const handleSelectItem = (item: Cloaker, checked: string | boolean) => {
    if (checked) {
      setSelectedCloakers((prev) => [...prev, item.id])
    } else {
      setSelectedCloakers((prev) => prev.filter((i) => i !== item.id))
    }
  }

  const handleConfirmSelection = () => {
    affiliationSettingsActions.addManySelected('cloakers', [...selectedCloakers])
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
                {cloakers?.cloakers?.length} {t.cloakers}{' '}
              </p>
            </span>
          </div>

          <hr />

          <div className="flex w-full items-center justify-between">
            <div className="flex items-center">
              <Checkbox
                checked={selectedCloakers?.length === cloakers?.cloakers?.length}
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
            {cloakers?.cloakers?.map((item) => (
              <div
                key={item?.id}
                className="flex min-h-[122px] w-full items-center justify-between rounded-lg bg-[#F8F9FA] p-2"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedCloakers?.some((i) => i === item?.id)}
                      onCheckedChange={(checked) => handleSelectItem(item, checked)}
                    />
                    <div className="flex flex-col gap-1">
                      <p className="font-semibold text-black-charcoal text-xs uppercase">
                        {t.cloakers}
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
            {t.select} {selectedCloakers?.length} {t.cloakers}
          </Button>
          <Button variant="outlined" onClick={close}>
            {t.cancel}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
})
