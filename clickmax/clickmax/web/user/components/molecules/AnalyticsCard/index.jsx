/* eslint-disable multiline-ternary */
'use client'
import { Drawers, Modals } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { calculateRate } from '@/utils/calculateRate'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { AnalyticsHeader } from './AnalyticsHeader'
import { BounceDisplay } from './BounceDisplay'
import { ListDisplay } from './ListDisplay'
import { ListProgress } from './ListDisplay/ListProgress'
import SemiCircularProgress from './SemiCircularProgressBar'
import { UTMChart } from './UtmChart'
import { UtmNotFound } from './UtmNotFound'

export default function AnalyticsCard ({ type = 'list', engagementType = 'single' }) {
  const {
    leads: { showUtmMetricsByListId, showMetricsMessageByListId, showLastOpenedMessagesByListIds },
  } = useSnapshot(globalStore)

  const t = useTranslations('Leads.Analytics')

  const allUtmData = showUtmMetricsByListId?.data?.utms?.map(item => ({ ...item, type: item.type, color: item.color }))

  const top5Utms = Object.values(
    (allUtmData || []).reduce((acc, item) => {
      if (!acc[item.type] || acc[item.type].rate < item.rate) {
        acc[item.type] = item
      }
      return acc
    }, {})
  ).slice(0, 5)

  const chartData = top5Utms?.map(item => ({
    name: `${item.type}: ${item.value}`,
    leads: calculateRate(item.rate),
    fill: item.color,
  }))

  const chartConfig = top5Utms?.map(item => ({
    label: `${item.type}: ${item.value}`,
    color: item.color,
  }))

  const hasUtmData = showUtmMetricsByListId?.data?.utms?.length > 0

  const emailRate = calculateRate(showMetricsMessageByListId?.data?.email?.visualized?.rate)
  const whatsappRate = calculateRate(showMetricsMessageByListId?.data?.whatsapp?.visualized?.rate)
  const telegramRate = calculateRate(showMetricsMessageByListId?.data?.telegram?.visualized?.rate)
  const averageRate = Math.round((emailRate + whatsappRate + telegramRate) / 3)
  const spamRate = calculateRate(showMetricsMessageByListId?.data?.email?.SpamNotification?.rate)
  const hardBounceRate = calculateRate(showMetricsMessageByListId?.data?.email?.HardBounce?.rate)
  const softBounceRate = calculateRate(showMetricsMessageByListId?.data?.email?.SoftBounce?.rate)
  const bounceValue = type === 'hardBounce' ? hardBounceRate : softBounceRate
  const lastOpenedRate = calculateRate(showLastOpenedMessagesByListIds?.data?.rate)
  const hotLeadsRate = lastOpenedRate
  const coldLeadsRate = 100 - lastOpenedRate

  const progressColor = type === 'hot' || type === 'cold' ? '#E4403B' : '#B3FF53'
  const progressValue = type === 'hot' ? hotLeadsRate : type === 'cold' ? coldLeadsRate : spamRate
  const isBounceRate = type === 'bounceRate' || type === 'hardBounce'

  const listData = [
    { title: t('email'), rate: `${emailRate}%` || '-' },
    { title: t('whatsapp'), rate: `${whatsappRate}%` || '-' },
    { title: t('telegram'), rate: `${telegramRate}%` || '-' }
  ]

  const contentByType = {
    list: {
      title: engagementType === 'single' ? t('listAnalytics') : t('listsAnalytics'),
      subtitle: t('contactsOpeningMessages')
    },
    hot: {
      title: t('hotLeads'),
      subtitle: t('openedLastMessages')
    },
    cold: {
      title: t('coldLeads'),
      subtitle: t('openedLastMessages')
    },
    utm: {
      title: t('utm'),
      subtitle: hasUtmData ? t('originContacts') : t('utmNotFound')
    },
    spam: {
      title: t('spam'),
      subtitle: t('ignoredEmails')
    },
    hardBounce: {
      title: t('hardBounce'),
      subtitle: t('invalidEmail')
    },
    bounceRate: {
      title: t('bounceRate'),
      subtitle: t('temporaryErrorContactServer')
    },
  }

  return (
    <div
    className={cn(
      'bg-white rounded-2xl max-w-[296px] min-w-[296px] max-h-[296px] p-8 w-full',
      {
        'max-w-[636px] min-w-[636px]': type === 'utm' && hasUtmData,
        'max-w-[328px] min-w-[328px] max-h-[142px]': isBounceRate,
      }
    )}
  >
    <div className="flex flex-col">
      <AnalyticsHeader
        title={contentByType[type].title}
        subtitle={contentByType[type].subtitle}
        isBounceRate={isBounceRate}
        type={type}
      />
      {type === 'list' && <ListDisplay listData={listData} />}
      <div
        className={cn('mt-6', {
          'mt-12': type === 'list',
          'mt-4 -ml-5': type === 'utm' && hasUtmData,
          'mt-0': isBounceRate,
          'mt-8': type === 'spam',
          'mt-3': type === 'utm' && !hasUtmData,
        })}
      >
        {type === 'utm' && hasUtmData ? (
          <UTMChart
            chartData={chartData}
            chartConfig={chartConfig}
            onSeeAll={() => modalActions.open({ id: Drawers.UTM_DETAILS })}
          />
        ) : type === 'utm' && !hasUtmData ? (
          <UtmNotFound onOpen={() => modalActions.open({ id: Modals.HELP_UTM })} />
        ) : type === 'list' ? (
          <ListProgress averageRate={averageRate} />
        ) : type !== 'bounceRate' && type !== 'hardBounce' ? (
          <SemiCircularProgress value={progressValue} pathColor={progressColor} />
        ) : (
          <BounceDisplay bounceValue={bounceValue} type={type} />
        )}
      </div>
    </div>
  </div>
  )
}
