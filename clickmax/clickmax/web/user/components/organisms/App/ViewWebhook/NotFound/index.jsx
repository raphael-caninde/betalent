'use client'

import { Icons, Typography } from '@/components/atoms'
import { useTranslations } from 'next-intl'

export default function NotFound () {
  const t = useTranslations('ViewsWebhook.NotFound')
  return (
    <div className='flex items-center w-full h-full mt-20'>
      <div className='max-w-[338px] m-auto flex flex-col items-center justify-center'>
        <div className='rounded-[4px] bg-[#FAFAFB]'>
          <Icons.Webhooks width={48} height={48} className='transition-colors stroke-heading'/>
        </div>

        <div className='text-center pt-2 pb-6 max-w-[338px]'>
          <Typography.Title className='pb-2 text-heading'>{t('title')}</Typography.Title>
          <Typography.Body className='text-heading'>{t('subtitle')}</Typography.Body>
        </div>
      </div>
    </div>
  )
}
