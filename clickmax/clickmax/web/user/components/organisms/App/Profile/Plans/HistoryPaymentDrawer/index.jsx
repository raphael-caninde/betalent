'use client'

import { Drawer } from '@/components/molecules'
import { Drawers } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { Typography } from '@/components/atoms'
import { useFormatter, useTranslations } from 'next-intl'

export default function HistoryPaymentDrawer () {
  const t = useTranslations('Profile.Drawers.HistoryPayment')
  const format = useFormatter()

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  return (
    <Drawer open={id === Drawers.HISTORY_PAYMENT} onOpenChange={handleClose}>
      <Drawer.Body className='sm:max-w-[470px]'>
        <Drawer.Close onClick={handleClose} />
        <Drawer.Title>{t('title')}</Drawer.Title>
        <div className='flex justify-between pb-[9px]'>
          <Typography.Body size='sm' className='text-subtitle'>
            {t('details')}
          </Typography.Body>
          <Typography.Body size='sm' className='text-subtitle'>
            {t('value')}
          </Typography.Body>
        </div>
        <ul className='pb-12'>
          {info?.data && info.data.map((order, index) => (
            <li key={index} className='flex justify-between items-center py-3'>
              <div>
                <Typography.Title className='text-sm font-semibold pb-2'>
                  {format.dateTime(new Date(order.createdAt), {
                    year: 'numeric',
                    month: 'numeric',
                    day: 'numeric',
                  })}
                </Typography.Title>
                <Typography.Subtitle
                  size='sm'
                  className='text-sm font-semibold'
                >
                  {t('purchase')}
                </Typography.Subtitle>
              </div>
              <Typography.Title className='text-sm font-semibold'>
                {format.number(order.amount / 100 || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </Typography.Title>
            </li>
          ))}
        </ul>
      </Drawer.Body>
    </Drawer>
  )
}
