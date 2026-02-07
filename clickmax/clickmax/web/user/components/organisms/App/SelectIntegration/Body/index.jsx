'use client'

import { findCheckoutLogo } from '@/utils/findCheckoutLogo'
import { ElevioCategories, integrationsData } from '@/constants'
import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import Link from 'next/link'
import { ElevioModal } from '@/components/molecules'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'

export default function Body () {
  const t = useTranslations('CreateIntegration')

  const {
    user: { profile },
  } = useSnapshot(globalStore)

  return (
    <div className='w-full flex flex-col gap-12'>
      <div className='w-full flex flex-col gap-8'>
        <p className='text-2xl font-semibold text-black-base pl-6'>{t('in')}</p>
        <div className='w-full flex flex-wrap gap-6'>
        {
          integrationsData.In
            .sort((a, b) => a.order - b.order)
            .map((plataform) => {
              if (plataform.type === 'startbet' && !profile?.flags?.startbetEnabled) {
                return null
              }

              return (
                <div key={plataform.order} className='w-full max-w-[408px] bg-white rounded-2xl p-6 flex flex-col justify-between'>
                  <div>
                    <div className='flex items-center gap-4'>
                      {findCheckoutLogo(plataform.type)}
                      <p className='text-base font-semibold text-black-base capitalize'>{plataform.name}</p>
                    </div>
                    <div className='flex flex-col gap-4 pt-[42px] pb-9'>
                      <p className='text-lg font-semibold text-black-base'>{t(`SelectIntegration.In.Order.${plataform.order}.title`)}</p>
                      <p className='text-sm font-medium text-gray-700'>{t(`SelectIntegration.In.Order.${plataform.order}.description`)}</p>
                    </div>
                  </div>
                  <Link href={`/integrations/select-integration/create?type=${plataform.type}`}>
                    <Button variant='outlined' className='min-w-[216px]'>{t('create')}</Button>
                  </Link>
                </div>
              )
            })
        }
        </div>
      </div>
      <div className='w-full flex flex-col gap-8'>
        <p className='text-2xl font-semibold text-black-base pl-6'>{t('out')}</p>
        <div className='w-full flex flex-wrap gap-6'>
          {
            integrationsData.Out
              .sort((a, b) => a.order - b.order)
              .map(plataform => (
              <div key={plataform.order} className='w-full max-w-[408px] bg-white rounded-2xl p-6 flex flex-col justify-between'>
                <div>
                  <div className='flex items-center gap-4'>
                    {findCheckoutLogo(plataform.type)}
                    <p className='text-base font-semibold text-black-base capitalize'>{plataform.name}</p>
                  </div>
                  <div className='flex flex-col gap-4 pt-[42px] pb-9'>
                  <p className='text-lg font-semibold text-black-base'>{t(`SelectIntegration.Out.Order.${plataform.order}.title`)}</p>
                  <p className='text-sm font-medium text-gray-700'>{t(`SelectIntegration.Out.Order.${plataform.order}.description`)}</p>
                  </div>
                </div>
                <Link href={`/integrations/select-integration/create?type=${plataform.type}${plataform.type === 'clickmax' ? '&event=' + plataform.event : ''}`}>
                  <Button variant='outlined' className='min-w-[216px]'>{t('createWebhook')}</Button>
                </Link>
              </div>
              ))
          }
        </div>
      </div>
      <ElevioModal
        category="Integrações"
        categoryId={ElevioCategories.WEBHOOK}
      />
    </div>
  )
}
