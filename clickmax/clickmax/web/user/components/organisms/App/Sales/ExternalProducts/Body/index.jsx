'use client'

import { globalActions, globalStore } from '@/store'
import {
  Skeleton,
  StatisticsBox,
} from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Body () {
  const t = useTranslations('Sales.Products.Body')

  const {
    analytics: { dashboard }
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.analytics.show({ pages: 'dashboard' })
  }, [])

  const format = useFormatter()

  const calculateBadgeType = (percent) => {
    switch (true) {
      case percent > 0:
        return 'ascendent'
      case percent < 0:
        return 'descendent'
      default:
        return 'neutral'
    }
  }

  if (dashboard.firstLoading) {
    return (
      <div className='w-full flex flex-col gap-8'>
        <div className='cards-container-cols-3'>
          <Skeleton className='w-full h-[168px] rounded-[4px]' />
          <Skeleton className='w-full h-[168px] rounded-[4px]' />
          <Skeleton className='w-full h-[168px] rounded-[4px]' />
        </div>
      </div>
    )
  }

  return (
    <div className='w-full flex flex-col gap-8'>
      <div className='cards-container-cols-3'>
        <StatisticsBox.Assembled
          badgeType={calculateBadgeType(dashboard.data?.salesPercent || 0)}
          rate={dashboard.data?.salesPercent || 0}
          title={
            <div className='flex gap-1 pt-5'>
              {t('Cards.title1')}
            </div>
          }
          value={dashboard.data?.sales || 0}
        />
        <StatisticsBox.Assembled
          badgeType={calculateBadgeType(dashboard.data?.revenuePercent || 0)}
          rate={dashboard.data?.revenuePercent || 0}
          title={
            <div className='flex gap-1 pt-5'>
              {t('Cards.title3')}
            </div>
          }
          value={format.number(dashboard.data?.revenue || 0, {
            style: 'currency',
            currency: 'BRL',
          })}
        />
      </div>
    </div>
  )
}
