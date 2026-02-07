/* eslint-disable react/no-unknown-property */

import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { Footer } from '@/components/organisms/Auth'
import Link from 'next/link'

export const metadata = {
  title: 'Outliers'
}

export default function OutliersPage () {
  const t = useTranslations('Migration')

  return (
    <div className='w-full h-full py-8 px-4'>
      <div className={cn('flex flex-col justify-between items-center max-w-[700px] mx-auto h-full')}>
          <div className="w-full flex flex-col items-center">
              <h1 className="text-[32px] font-bold text-heading mr-auto">{t('title')}</h1>
              <div className="pt-6">
                <p
                  className="text-[16px] text-subtitle"
                >{t('subtitle')}</p>
                <p
                  className="text-[16px] pt-6 text-subtitle"
                >{t('message')}</p>
              </div>
              <div className="w-full mt-10 mb-10 flex max-h-[394px] max-w-[700px] h-full">
                <iframe id="panda-9c6f0bf3-f19a-44fd-bc16-08096812a6b2" src="https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=9c6f0bf3-f19a-44fd-bc16-08096812a6b2"
                style={{ border: 'none' }}
                className="w-full h-[200%] mb-[25%] sm:h-[394px] sm:mb-0"
                allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture" allowFullScreen fetchPriority="high" />
              </div>

              <div className='flex w-full flex-col pt-10 gap-6 justify-between items-center sm:flex-row'>
                <Link href='/forgot-password' className='flex w-full btn btn-primary max-w-[339px] text-sm justify-center'>
                  {t('ActionButtons.forgotPassword')}
                </Link>
                <Link href='/login' className='flex w-full btn btn-outlined max-w-[339px] text-sm justify-center'>
                    {t('ActionButtons.login')}
                </Link>
              </div>
          </div>
          <div className='mt-auto pt-10' >
            <Footer />
          </div>
      </div>
    </div>
  )
}
