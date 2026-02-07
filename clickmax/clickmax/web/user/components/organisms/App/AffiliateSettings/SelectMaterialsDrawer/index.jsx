'use client'

import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetSubtitle, SheetTitle } from '@/components/molecules/Sheet'
import { Drawers, Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import { drawerActions } from '@/store/ducks/drawer'
import { modalActions } from '@/store/ducks/modal'
import { cn } from '@/utils/classnames'
import { formatFileSize } from '@/utils/formatFileSize'
import { Button, Icons } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'

export default function SelectMaterialsDrawer () {
  const t = useTranslations('SelectMaterialsDrawer')

  const [allAssetsInProject, setAllAssetsInProject] = useState([])

  const {
    assets,
    affiliatesConfigs,
    drawer: { id, info },
    project,
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (project.show.data?.id) {
      globalActions.affiliatesConfigs.getAssetsForSelection(project.show.data.id)
      globalActions.assets.listAll({ page: 1, perPage: 1000, projectId: project.show.data.id })
    }
  }, [])

  const handleClose = () => {
    drawerActions.close()
  }

  useEffect(() => {
    if (assets.listAll.data.length > 0 && affiliatesConfigs.config.assets.length > 0) {
      const allAssets = assets.listAll.data.filter(item => affiliatesConfigs.config.assets.includes(item.id))

      setAllAssetsInProject(allAssets)
    }
  }, [assets.listAll.data, affiliatesConfigs.config.assets])

  const handleConfirmSelection = () => {
    affiliatesConfigsActions.setAssets(allAssetsInProject.map(asset => asset.id))
    handleClose()
  }

  return (
    <Sheet open={id === Drawers.SELECT_MATERIALS} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col justify-between items-center'>
        <div className='w-full flex flex-col gap-10'>
          <div className='w-full flex items-center justify-between'>
            <SheetHeader className="gap-1">
              <SheetSubtitle>{t('title')}</SheetSubtitle>
              <SheetTitle>{info?.name}</SheetTitle>
            </SheetHeader>
          </div>

          <div
            className={cn('w-full bg-[#F5F7F9] flex justify-center items-end rounded-2xl cursor-pointer')}
            onClick={() => {
              modalActions.open({ id: Modals.ASSETS })
            }}
          >
            <div className='w-full p-10'>
              <p className='text-sm font-semibold text-primary-800 text-center'>{t('uploadText1')}</p>
              <p className='text-center text-sm font-medium text-gray-500 pt-5'>{t('uploadText2')}</p>
            </div>
          </div>
          <div className='flex flex-col gap-10'>
            <p className='text-sm font-bold text-black-base'>{t('uploads')}</p>

            <div className='w-full flex flex-col gap-10'>
              {
                allAssetsInProject.map(item => (
                  <div key={item.id} className='flex gap-3 items-center'>
                    <div className='bg-gray-100 min-w-[42px] h-[42px] flex justify-center items-center rounded-lg'>
                      <Icons.List width={24} height={24} className='stroke-primary-900' />
                    </div>
                    <div className='w-full flex justify-between items-start'>
                      <p className='truncate'>{item.name}</p>
                      <div className='flex gap-3 items-center'>
                        <p className='text-xs font-medium text-black-base uppercase min-w-fit'>{formatFileSize(item.size)}</p>
                        |
                        <Icons.Delete
                          onClick={() => setAllAssetsInProject(prev => prev.filter(i => i.id !== item.id))}
                          className='cursor-pointer'
                          width={16}
                          height={16}
                        />
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>

          </div>
        </div>

        <SheetFooter
          className={cn(
            'sm:flex-col w-full items-center justify-center gap-2 pt-16 absolute bottom-6 bg-select-page-gradient'
          )}
        >
          <Button
            className="min-w-[286px] py-4 px-6"
            onClick={handleConfirmSelection}
          >
            {t('save')}
          </Button>
          <Button variant='outlined border-none' onClick={handleClose}>
            {t('cancel')}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
