'use client'

import { cn } from '@/utils/classnames'
import { Icons } from '../../atoms'
import { manrope } from '@/styles/fonts'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

export default function Banner ({ title, subtitle, link }) {
  const t = useTranslations('Components.Banner')

  return (
    <div className='flex relative border-0 rounded min-h-[70px] justify-between items-center py-2 mb-8'>
      <img src='/images/bannerLayer.png' className='absolute object-fill w-full h-full object-left' />
      <div className='flex w-full z-10 items-center gap-5 pl-4'>
        <Icons.Warning width={32} height={32} className="w-[32px] h-[32px] min-h-[32px] min-w-[32px] stroke-alert-max fill-alert-max" />
        <p
          className={cn(
            'leading-5 text-sm text-heading font-medium',
            manrope.className
          )}
        >
          <span className='font-bold'>{title}</span> {subtitle}
        </p>
      </div>

      <Link href={link} className='flex z-10 items-center w-full max-w-[208px] ml-12 mr-4 px-4 py-2 text-xs font-bold gap-2 rounded bg-white border border-gray-400 btn btn-outlined'>
        <Icons.HelpBalloon width={16} height={16} className="stroke-primary-max h-[16px] w-[16px] min-w-[16px] min-h-[16px]" />
        <span>{t('title')}</span>
      </Link>
    </div>
  )
}
