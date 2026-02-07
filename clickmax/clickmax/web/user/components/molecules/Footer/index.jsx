'use client'

import Link from 'next/link'
import { Icons } from '@clickmax/ui'
import { useTranslations } from 'next-intl'

export default function FooterDS () {
  const t = useTranslations('Components.Footer')

  return (
    <footer>
      <div className="w-full pb-8 bg-gray-base px-12">
        <div className='w-full h-px border-t border-gray-300' />
        <div className="flex justify-between pt-16">
          <div>
            <Icons.Clickmax className="fill-gray-600 w-[82px] h-4" />
          </div>
          <div className="flex justify-end gap-x-[106px]">
            <div className="flex flex-col gap-6">
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('support')}</Link>
            </div>
            <div className="flex flex-col gap-6">
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('terms')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('privacyPolicy')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('cookiePolicy')}</Link>
            </div>
            <div className="flex flex-col gap-6">
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/projects'>{t('projects')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('pages')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('domains')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('funnels')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/'>{t('cloakers')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/leads'>{t('leads')}</Link>
              <Link className='text-[13px] text-gray-700 font-semibold leading-[100%]' href='/integrations'>{t('integrations')}</Link>
            </div>
          </div>
        </div>
        <div>
          <p className="text-gray-400 text-sm font-semibold pt-3">{t('copyright')}</p>
        </div>
      </div>
    </footer>
  )
}
