'use client'

import { Icons, Typography } from '@/components/atoms'
import { useTranslations } from 'next-intl'

export default function NotFound () {
  const t = useTranslations('Cloakers.List.NotFound')

  return (
    <div className='w-full'>
      <div className='max-w-[338px] m-auto py-32 flex flex-col items-center justify-center'>
        <Icons.List width={42} height={45} className='transition-colors stroke-heading'/>

        <div className='text-center pt-2 pb-6 max-w-[338px]'>
          <Typography.Title className='pb-2 text-heading'>{t('title')}</Typography.Title>
          <Typography.Body className='text-heading'>{t('subtitle')}</Typography.Body>
        </div>

      </div>
    </div>
  )
}
