'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers, Modals } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button } from '@clickmax/ui'

export default function ViewDetailsDrawer () {
  const t = useTranslations('AffiliatesRequests.ViewDetails')

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  return (
    <Sheet
      open={id === Drawers.VIEW_DETAILS}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col h-full gap-10'>
        <SheetHeader>
          <SheetTitle>
            <div className="flex-col items-center gap-2">
              <p className='text-xs font-semibold text-black-base'>{t('titleDrawer')}</p>
              <p className='text-lg font-semibold text-black-base'>{info?.affiliate?.affiliateName}</p>
            </div>
          </SheetTitle>
          <span className='flex gap-2 items-center text-sm font-medium text-black-base'>{t('email')} <p className='text-gray-500'>{info?.affiliate?.email}</p></span>
        </SheetHeader>
        <hr className='w-full' />
        <div className='w-full flex flex-col gap-8 bg-[#F8F9FA] rounded-lg px-4 py-10'>
          <div className="flex-col items-center gap-2">
            <p className='text-sm font-semibold text-black-base'>{t('project')}</p>
            <p className='text-lg font-semibold text-black-base'>{info?.affiliate?.projectName}</p>
          </div>

          <hr />

          <div className='w-ful flex gap-8'>
            <div className="flex flex-col gap-2">
              <p className='text-sm font-semibold text-black-base'>{t('date')}</p>
              <p className='text-sm font-medium text-gray-600'>{info?.affiliate?.date}</p>
            </div>
            <div className="flex flex-col gap-2">
              <p className='text-sm font-semibold text-black-base'>{t('origin')}</p>
              <p className='text-sm font-medium text-gray-600'>Marketplace</p>
            </div>
          </div>

          <hr />

          <div className="flex flex-col gap-2">
            <p className='text-sm font-semibold text-black-base'>{t('message')}</p>
            <p className='text-sm font-medium text-gray-600'>{info?.affiliate?.requestMessage}</p>
          </div>
        </div>
        <div className='flex flex-col items-center gap-4 mt-auto pt-9'>
          <Button size='large' onClick={() => modalActions.open({ id: Modals.ACCEPT_AFFILIATE, info: { affiliate: info?.affiliate } })}>{t('approve')}</Button>
          <Button size='large' colorScheme='red' onClick={() => modalActions.open({ id: Modals.REJECT_AFFILIATE, info: { affiliate: info?.affiliate } })}>{t('reject')}</Button>
          <Button variant='outlined' onClick={handleClose} className='ring-0 text-primary-800'>{t('cancel')}</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
