import * as IconPhosphor from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Skeleton from '@/components/atoms/skeleton'
import Card from '@/components/molecules/card'
import {
  useGetLeadActivitiesByIdQuery,
  useGetLeadProductsByIdQuery,
} from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'
import { LeadActivityList } from './lead-activity-list'
import { LeadActivityZigZag } from './lead-activity-zigzag'
import { type ActivityModeType, SelectorActivityMode } from './selector-activity-mode'

type TabActivityProps = {
  title: string
  value: string | number
  isSelected?: boolean
  onClick: () => void
}

const TabActivity = ({ title, value, isSelected, onClick }: TabActivityProps) => {
  return (
    <button
      type="button"
      className={cn(
        'h-[48px] w-full min-w-fit max-w-full items-center justify-center rounded-xl bg-[#ffffff66] px-6 py-[12px] font-inter font-medium text-slate-10 shadow-card-disabled backdrop-blur-sm lg:max-w-[221px]',
        {
          'bg-[#ffffffcc] text-slate-12 shadow-card': isSelected,
        },
      )}
      onClick={onClick}
    >
      {`${title} (${value})`}
    </button>
  )
}

type SelectTabsTypes = 'all' | 'purchases' | 'pages' | 'messages' | 'tags'

export const ACTIVITY_CATEGORIES_MAP: Record<SelectTabsTypes, string[]> = {
  all: [],
  purchases: ['Checkout', 'PaymentFailedOrExpired'],
  pages: ['PageView', 'Cart'],
  messages: ['Chat', 'Email'],
  tags: ['Tag'],
}

const EmptyActivities = ({ selectedTab }: { selectedTab: SelectTabsTypes }) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Activity', { returnObjects: true })

  return (
    <div className="flex h-[300px] flex-col items-center justify-center gap-4">
      <img
        className="h-auto w-full max-w-[147px] pb-2"
        src="/images/empty-state.webp"
        alt="Empty State"
      />

      {selectedTab === 'all' ? (
        <p className="font-inter font-medium text-lg text-neutral-900 leading-[140%]">
          {t.empty.all}
        </p>
      ) : (
        <p className="font-inter font-medium text-lg text-neutral-900 leading-[140%]">
          {t.empty.others.replace('[cat]', t.tabs[selectedTab])}
        </p>
      )}
    </div>
  )
}

export type LeadActivityProps = {
  leadId?: string
}

export const LeadActivity = ({ leadId }: LeadActivityProps) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Product', { returnObjects: true })
  const t2 = translations('LeadHistory.Activity', { returnObjects: true })

  const [selectedTab, setSelectedTab] = useState<SelectTabsTypes>('all')
  const [mode, setMode] = useState<ActivityModeType>('zig-zap')

  const { data, isLoading } = useGetLeadProductsByIdQuery(leadId || '')
  const { data: dataActivity, isLoading: isLoadingActivity } = useGetLeadActivitiesByIdQuery(
    leadId || '',
  )

  const leadData = data?.data

  const activitiesByCategory = useMemo(() => {
    const activities = dataActivity || []

    const result: Record<SelectTabsTypes, number> = {
      all: activities.length,
      purchases: 0,
      pages: 0,
      messages: 0,
      tags: 0,
    }

    for (const activity of activities) {
      const category = activity.category || 'other'

      for (const [tab, categories] of Object.entries(ACTIVITY_CATEGORIES_MAP)) {
        if (tab !== 'all' && categories.includes(category)) {
          result[tab as SelectTabsTypes] += 1
          break
        }
      }
    }

    return result
  }, [dataActivity])

  const filteredActivities = useMemo(() => {
    if (!dataActivity || dataActivity.length === 0) {
      return []
    }

    if (selectedTab === 'all') {
      return dataActivity
    }

    const categoriesToFilter = ACTIVITY_CATEGORIES_MAP[selectedTab]
    return dataActivity.filter((activity) => categoriesToFilter.includes(activity.category))
  }, [dataActivity, selectedTab])

  return (
    <div className="flex flex-col gap-6">
      {isLoading ? (
        <Skeleton.Cards repeat={4} className="h-[118px] w-full max-w-[462px] rounded-[4px]" />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="cards-container-cols-4 !gap-4">
            <Card
              title={t.cards.product}
              value={leadData?.qtdProducts || 0}
              icon={<IconPhosphor.Browser width={16} height={16} />}
            />
            <Card
              title={t.cards.purchases}
              value={leadData?.qtdTransactions || 0}
              icon={<IconPhosphor.Browser width={16} height={16} />}
            />
            <Card
              title={t.cards.ltv}
              value={formatCurrency((leadData?.LTV || 0) / 100)}
              icon={<IconPhosphor.Browser width={16} height={16} />}
            />
            <Card
              title={t.cards.ticket}
              value={formatCurrency((leadData?.avgTicket || 0) / 100)}
              icon={<IconPhosphor.Browser width={16} height={16} />}
            />
          </div>
        </div>
      )}

      <div
        className="rounded-2xl p-4"
        style={{
          background:
            'linear-gradient(0deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.16) 100%), #F4F5F5',
        }}
      >
        <div className="mb-4 flex justify-between gap-2">
          <h3 className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl">{t2.title}</h3>

          <SelectorActivityMode
            mode={mode}
            setMode={(newMode) => {
              setMode(newMode)
            }}
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-2 2xl:flex-nowrap">
          <TabActivity
            title={t2.tabs.all}
            value={dataActivity?.length || 0}
            onClick={() => setSelectedTab('all')}
            isSelected={selectedTab === 'all'}
          />
          <TabActivity
            title={t2.tabs.purchases}
            value={activitiesByCategory?.purchases || 0}
            onClick={() => setSelectedTab('purchases')}
            isSelected={selectedTab === 'purchases'}
          />
          <TabActivity
            title={t2.tabs.pages}
            value={activitiesByCategory?.pages || 0}
            onClick={() => setSelectedTab('pages')}
            isSelected={selectedTab === 'pages'}
          />
          <TabActivity
            title={t2.tabs.messages}
            value={activitiesByCategory?.messages || 0}
            onClick={() => setSelectedTab('messages')}
            isSelected={selectedTab === 'messages'}
          />
          <TabActivity
            title={t2.tabs.tags}
            value={activitiesByCategory?.tags || 0}
            onClick={() => setSelectedTab('tags')}
            isSelected={selectedTab === 'tags'}
          />
        </div>

        {filteredActivities.length === 0 && <EmptyActivities selectedTab={selectedTab} />}

        {mode === 'list' ? (
          <LeadActivityList activities={filteredActivities} isLoading={isLoadingActivity} />
        ) : (
          <LeadActivityZigZag activities={filteredActivities} isLoading={isLoadingActivity} />
        )}
      </div>
    </div>
  )
}
