'use client'

import { Drawers, Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useFormatter, useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Button, Label } from '@clickmax/ui'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import Link from 'next/link'
import EditComissionModal from '../EditComissionModal'
import { modalActions } from '@/store/ducks/modal'

export default function InfoDrawer () {
  const t = useTranslations('MyAffiliates.Info')
  const { modal } = useSnapshot(globalStore)
  const format = useFormatter()

  const handleClose = () => globalActions.modal.close()

  return (
    <Sheet open={modal.id === Drawers.INFO_COMMISION} onOpenChange={handleClose}>
      <SheetContent className='h-full flex flex-col justify-between items-center'>
        <div className='w-full flex flex-col gap-10'>
          <SheetHeader className='gap-2'>
            <p className='text-[9px] font-semibold text-black-base'>{t('title')}</p>
            <SheetTitle>
              {modal?.info?.affiliate?.affiliateName}
            </SheetTitle>
          </SheetHeader>

          <div className='w-full flex flex-col gap-6'>
            <div className='w-full flex gap-2 items-center'>
              <Label>{t('email')}</Label>
              <p className='text-sm font-medium text-gray-500'>{modal?.info?.affiliate?.email}</p>
            </div>
          </div>

          <hr />

          <div className='w-full flex flex-col gap-8 bg-[#F8F9FA] px-4 py-10 rounded-lg'>
            <div>
              <p className='text-sm font-medium text-black-base'>{t('project')}</p>
              <p className='text-lg font-semibold text-black-base capitalize'>{modal?.info?.affiliate?.projectName}</p>
            </div>

            <hr />

            <div className='flex gap-8'>
              <div className='flex flex-col gap-2'>
                <p className='text-sm font-medium text-black-base'>{t('totalSales')}</p>
                <p className='text-lg font-semibold text-black-base'>{modal?.info?.affiliate?.numberOfSales}</p>
              </div>

              <div className='flex flex-col gap-2'>
                <p className='text-sm font-medium text-black-base'>{t('salesTotal')}</p>
                <p className='text-lg font-semibold text-black-base'>{format.number(modal?.info?.affiliate?.salesAmount / 100 || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}</p>
              </div>
            </div>

            <div className='w-full flex flex-col gap-8'>
              <div className='w-full flex flex-col gap-2'>
                <p className='text-sm font-medium text-black-base'>{t('commission')}</p>
                <div className='w-full flex flex-col gap-4'>
                  {
                    modal?.info?.affiliate?.offers?.map(offer => (
                      <div key={offer.id} className='w-full flex justify-between items-center'>
                        <p className='text-2xl font-semibold text-black-base'>{offer.affiliateCommission}%</p>
                        <p className='text-sm font-medium text-black-base capitalize'>{offer.name}</p>
                      </div>
                    ))
                  }
                </div>
              </div>

              <span onClick={() => modalActions.open({ id: Modals.EDIT_COMMISION, info: modal?.info?.affiliate })} className='text-sm font-medium text-[#4457FF] cursor-pointer'>{t('changeCommission')}</span>
            </div>
          </div>
        </div>
        <div className='flex flex-col gap-4 items-center'>
          <Button asChild className="min-w-[286px] py-4 px-6 flex justify-center items-center">
            <Link href={`/affiliates/my-affiliates/${modal?.info?.affiliate?.affiliateId}?projectId=${modal?.info?.affiliate?.projectId}`}>
              {t('view')}
            </Link>
          </Button>
          <Button onClick={handleClose} type='button' variant='outlined' className='ring-0'>
            {t('cancel')}
          </Button>
        </div>
      </SheetContent>

      <EditComissionModal/>
    </Sheet>
  )
}
