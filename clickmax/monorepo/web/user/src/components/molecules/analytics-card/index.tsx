import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import useRouterHook from '@/hook/use-router'
import {
  useGetListsQuery,
  useGetUtmMetricsByListIdQuery,
  useGetUtmMetricsByOwner,
} from '@/services/crm/use-crm-query'
import {
  useLoadLastOpenedMessagesByListIdsQuery,
  useLoadMessageMetricsByListIdsQuery,
} from '@/services/hermes/use-hermes-query'
import { cn } from '@/shared/lib/classnames'
import { openUtmDetailsDrawer } from '@/store/drawers/open-drawers'
import { listsStore } from '@/store/ducks/lists'
import { calculateRate } from '@/utils/calculate-rate'
import { AnalyticsHeader } from './analytics-header'
import { BounceDisplay } from './bounce-display'
import { ListDisplay } from './list-display'
import { ListProgress } from './list-display/list-progress'
import SemiCircularProgress from './semi-circular-progress-bar'
import { UTMChart } from './utm-chart'

type BaseUtmItem = {
  value: string
  rate: number
  count: number
}

export default function AnalyticsCard({ type = 'list', engagementType = 'single' }) {
  const { listId } = useRouterHook()

  const { filters } = useSnapshot(listsStore)

  const { data: listAll } = useGetListsQuery({
    page: filters.page,
    perPage: filters.perPage,
  })

  const { data: showUtmMetricsByOwner } = useGetUtmMetricsByOwner({
    enabled: !listId,
  })

  const { data: showUtmMetricsByListId } = useGetUtmMetricsByListIdQuery(listId)

  const { data: showMetricsMessageByListId } = useLoadMessageMetricsByListIdsQuery({
    filter: { status: 'visualized', platform: 'email' },
    listIds: listId ? [listId] : (listAll?.data?.map((list) => list.id) ?? []),
  })

  const { data: showLastOpenedMessagesByListIds } = useLoadLastOpenedMessagesByListIdsQuery({
    n: 3,
    platform: 'email',
    listIds: listId ? [listId] : (listAll?.data?.map((list) => list.id) ?? []),
  })

  const { t: translations } = useTranslation()
  const t = translations('Leads.Analytics', {
    returnObjects: true,
  })

  const activeUtmMetrics = listId ? showUtmMetricsByListId : showUtmMetricsByOwner

  const newUtmMetrics = {
    totalLeadsSubmission: activeUtmMetrics?.totalLeadsSubmission,
    utms: [
      ...(activeUtmMetrics?.utmSource || []).map((item: BaseUtmItem) => ({
        ...item,
        type: 'Source',
        color: '#84DDDB',
      })),
      ...(activeUtmMetrics?.utmMedium || []).map((item: BaseUtmItem) => ({
        ...item,
        type: 'Medium',
        color: '#6EFFAD',
      })),
      ...(activeUtmMetrics?.utmCampaign || []).map((item: BaseUtmItem) => ({
        ...item,
        type: 'Campaign',
        color: '#B5ED7A',
      })),
      ...(activeUtmMetrics?.utmTerm || []).map((item: BaseUtmItem) => ({
        ...item,
        type: 'Term',
        color: '#EBED7A',
      })),
      ...(activeUtmMetrics?.utmContent || []).map((item: BaseUtmItem) => ({
        ...item,
        type: 'Content',
        color: '#FFD675',
      })),
    ],
  }

  const allUtmData = newUtmMetrics?.utms?.map((item) => ({
    ...item,
    type: item.type,
    color: item.color,
  }))

  const top5Utms = Object.values(
    (allUtmData || []).reduce((acc: { [key: string]: any }, item) => {
      if (!acc[item.type] || acc[item.type].rate < item.rate) {
        acc[item.type] = item
      }
      return acc
    }, {}),
  ).slice(0, 5)

  const chartData = top5Utms?.map((item) => ({
    name: `${item.type}: ${item.value}`,
    leads: calculateRate(item.rate),
    fill: item.color,
  }))

  const chartConfig = top5Utms?.map((item) => ({
    label: `${item.type}: ${item.value}`,
    color: item.color,
  }))

  const hasUtmData = newUtmMetrics?.utms?.length > 0

  const emailRate = calculateRate(showMetricsMessageByListId?.email?.visualized?.rate)
  const whatsappRate = calculateRate(showMetricsMessageByListId?.whatsapp?.visualized?.rate)
  const telegramRate = calculateRate(showMetricsMessageByListId?.telegram?.visualized?.rate)
  const averageRate = Math.round((emailRate + whatsappRate + telegramRate) / 3)
  const spamRate = calculateRate(showMetricsMessageByListId?.email?.SpamNotification?.rate)
  const hardBounceRate = calculateRate(showMetricsMessageByListId?.email?.HardBounce?.rate)
  const softBounceRate = calculateRate(showMetricsMessageByListId?.email?.SoftBounce?.rate)
  const bounceValue = type === 'hardBounce' ? hardBounceRate : softBounceRate
  const lastOpenedRate = calculateRate(showLastOpenedMessagesByListIds?.rate)
  const hotLeadsRate = lastOpenedRate
  const coldLeadsRate = 100 - lastOpenedRate

  const progressColor = type === 'hot' || type === 'cold' ? '#E4403B' : '#B3FF53'
  const progressValue = type === 'hot' ? hotLeadsRate : type === 'cold' ? coldLeadsRate : spamRate
  const isBounceRate = type === 'bounceRate' || type === 'hardBounce'

  const listData = [
    { title: t.email, rate: `${emailRate}%` || '-' },
    { title: t.whatsapp, rate: `${whatsappRate}%` || '-' },
    { title: t.telegram, rate: `${telegramRate}%` || '-' },
  ]

  const contentByType = {
    list: {
      title: engagementType === 'single' ? t.listAnalytics : t.listsAnalytics,
      subtitle: t.contactsOpeningMessages,
    },
    hot: {
      title: t.hotLeads,
      subtitle: t.openedLastMessages,
    },
    cold: {
      title: t.coldLeads,
      subtitle: t.notOpenedLastMessages,
    },
    utm: {
      title: t.utm,
      subtitle: hasUtmData ? t.originContacts : t.utmNotFound,
    },
    spam: {
      title: t.spam,
      subtitle: t.ignoredEmails,
    },
    hardBounce: {
      title: t.hardBounce,
      subtitle: t.invalidEmail,
    },
    bounceRate: {
      title: t.bounceRate,
      subtitle: t.temporaryErrorContactServer,
    },
  }

  return (
    <div className={cn('w-full rounded-[14px] shadow-card-lead-list backdrop-blur-sm')}>
      <div className="flex flex-col">
        <AnalyticsHeader
          title={contentByType[type as keyof typeof contentByType].title}
          subtitle={contentByType[type as keyof typeof contentByType].subtitle}
          isBounceRate={isBounceRate}
          type={type}
        />
        <div className="flex flex-col gap-4 p-6">
          {type === 'list' && <ListDisplay listData={listData} />}
          <div
            className={cn('mt-6', {
              'mt-12': type === 'list',
              '-ml-5 mt-4': type === 'utm' && hasUtmData,
              'mt-0': isBounceRate,
              'mt-8': type === 'spam',
              'mt-3': type === 'utm' && !hasUtmData,
            })}
          >
            {type === 'utm' && hasUtmData ? (
              <UTMChart
                chartData={chartData}
                chartConfig={chartConfig}
                onSeeAll={() => openUtmDetailsDrawer({ newUtmMetrics })}
              />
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
    </div>
  )
}
