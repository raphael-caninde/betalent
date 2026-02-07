'use client'

import { Checkbox } from '@/components/atoms'
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetSubtitle,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import { modalActions } from '@/store/ducks/modal'
import { cn } from '@/utils/classnames'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'

export default function SelectCloakersDrawer () {
  const t = useTranslations('SelectCloakersDrawer')

  const {
    modal: { id, info },
    affiliatesConfigs,
    project,
  } = useSnapshot(globalStore)

  const [selectedCloakers, setSelectedCloakers] = useState(
    affiliatesConfigs.config.cloakers || []
  )

  useEffect(() => {
    if (project.show.data?.id) {
      globalActions.affiliatesConfigs.getCloakersForSelection(project.show.data.id, { pageIds: affiliatesConfigs.getForSelection.cloakers.pageIds })
    }
  }, [project.show.data, affiliatesConfigs.getForSelection.cloakers.pageIds])

  const handleClose = () => {
    modalActions.close()
  }

  const handleClean = () => {
    setSelectedCloakers([])
  }

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedCloakers(affiliatesConfigs.getForSelection.cloakers?.data.map(i => i.id))
    } else {
      handleClean()
    }
  }

  const handleSelectItem = (item, checked) => {
    if (checked) {
      setSelectedCloakers(prev => [...prev, item.id])
    } else {
      setSelectedCloakers(prev => prev.filter(i => i !== item.id))
    }
  }

  const handleConfirmSelection = () => {
    affiliatesConfigsActions.setCloakers(selectedCloakers)
    handleClose()
  }

  return (
    <Sheet open={id === Drawers.SELECT_CLOAKERS} onOpenChange={handleClose}>
      <SheetContent className="flex flex-col justify-between items-center">
        <div className="w-full flex flex-col gap-10">
          <div className="w-full flex items-center justify-between">
            <SheetHeader className="gap-1">
              <SheetSubtitle>{t('title')}</SheetSubtitle>
              <SheetTitle>{info?.name}</SheetTitle>
            </SheetHeader>
            <span className="border border-[#D0D5DD] rounded-md py-0.5 px-1.5">
              <p className="text-xs font-medium text-black-base capitalize">
                {affiliatesConfigs.getForSelection.cloakers?.data?.length } {t('cloakers')}{' '}
              </p>
            </span>
          </div>

          <hr />

          <div className="w-full flex items-center justify-between">
            <div className="flex items-center">
              <Checkbox
                checked={selectedCloakers.length === affiliatesConfigs.getForSelection.cloakers?.data?.length}
                onCheckedChange={handleSelectAll}
              />
              <p className="text-sm font-semibold text-black-base">
                {t('selectAll')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClean}
              className="text-xs font-semibold text-primary-800"
            >
              {t('clean')}
            </button>
          </div>

          <div className="w-full flex flex-col gap-4 overflow-auto max-h-[600px] hidden-scroll pb-16">
            {affiliatesConfigs.getForSelection.cloakers?.data && affiliatesConfigs.getForSelection.cloakers?.data?.map(item => (
              <div
                key={item?.id}
                className="w-full rounded-lg p-2 bg-[#F8F9FA] flex justify-between items-center min-h-[122px]"
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedCloakers.some(i => i === item?.id)}
                      onCheckedChange={checked =>
                        handleSelectItem(item, checked)
                      }
                    />
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-semibold text-primary-600 uppercase">
                        {t('cloakers')}
                      </p>
                      <p className="text-xs font-medium text-gray-800 max-w-[90%] truncate">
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
            'sm:flex-col w-full items-center justify-center gap-2 pt-16 absolute bottom-6 bg-select-page-gradient'
          )}
        >
          <Button
            className="min-w-[286px] py-4 px-6"
            disabled={selectedCloakers.length === 0}
            onClick={handleConfirmSelection}
          >
            {t('select')} {selectedCloakers.length} {t('cloakers')}
          </Button>
          <Button variant="outlined border-none" onClick={handleClose}>
            {t('cancel')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
