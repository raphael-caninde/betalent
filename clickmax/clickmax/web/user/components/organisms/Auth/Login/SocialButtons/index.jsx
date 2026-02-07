'use client'

import { SocialButton } from '@/components/molecules'
import { manrope } from '@/styles/fonts'
import { cn } from '@/utils/classnames'

import { useTranslations } from 'next-intl'

export default function SocialButtons () {
  const t = useTranslations('Login')

  return (
    <>
      <div className='flex flex-row items-center justify-center gap-4 my-10'>
        <div className=' flex w-full h-[1.5px] bg-[#E1E2E5] rounded-[4px]' />
        <p
          className={cn(
            'text-center min-w-max text-subtitle text-sm leading-5',
            manrope.className
          )}
        >
          {t('signInWith')}
        </p>
        <div className='flex w-full h-[1.5px] bg-[#E1E2E5] rounded-[4px]' />
      </div>

      <div>
        <SocialButton.Google />
        <div className='flex flex-row gap-4 mt-4'>
          <SocialButton.Facebook />
          <SocialButton.Apple />
        </div>
      </div>
    </>
  )
}
