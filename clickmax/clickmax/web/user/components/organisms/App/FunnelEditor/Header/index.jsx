'use client'

import { Avatar, Icons, Switch } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { funnelEditorActions } from '@/store/ducks/funnelEditor'
import { cn } from '@/utils/classnames'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import SEO from '../SEO'
import Script from '../Script'
import Link from 'next/link'
import Settings from '../Settings'
import { Modals } from '@/constants'
import { useTranslations, useFormatter } from 'next-intl'
import { Transition } from '@headlessui/react'
import { Select, StatisticsBadge, Icons as IconsUi } from '@clickmax/ui'

const className = {
  filter: {
    default: 'transition-colors duration-300 p-1 rounded-lg',
    inactive: 'hover:bg-neutral-200',
    active: 'bg-[#A4BDFF]',
  },
}

export default function Header () {
  const t = useTranslations('FunnelEditor.Header')
  const { projectSlug, funnelPath } = useParams()

  const formatter = useFormatter()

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

  const {
    funnel: {
      show: { data: funnel },
    },
    user,
    funnelEditor,
    analytics: {
      funnelEditor: { data: analytics, isSuccess },
    },
  } = useSnapshot(globalStore)

  const items = [
    {
      icon: Icons.Map,
      value: 'map',
      onClick: () => funnelEditorActions.toggleMap(),
    },
  ]

  useEffect(() => {
    globalActions.user.getProfile()
    globalActions.funnel.show({ projectSlug, funnelPath })
  }, [])

  const periods = [
    {
      id: '30d',
      value: t('30d'),
    },
    {
      id: '15d',
      value: t('15d'),
    },
    {
      id: '7d',
      value: t('7d'),
    },
  ]

  const [selectPeriod, setSelectPeriod] = useState(periods[0])

  const filteredPeriods = periods.filter(
    period => period.id !== selectPeriod.id
  )

  useEffect(() => {
    if (funnel && funnelEditor?.nodes && funnelEditor?.edges) {
      const { id, path, domainName, projectId } = funnel
      const { nodes, edges } = funnelEditor

      const nodesWithIdTypeSlug = nodes.reduce((acc, node) => {
        const { id, data } = node
        acc[id] = {
          id,
          type: data.page.type,
          slug: data.page?.slug,
        }
        return acc
      }, {})

      const edgesWithSlug = edges
        .filter(edge => edge.source && edge.target)
        .map(({ source, target }) => ({
          source,
          sourceSlug: nodesWithIdTypeSlug[source]?.slug,
          target,
          targetSlug: nodesWithIdTypeSlug[target]?.slug,
        }))

      const nodesArray = Object.values(nodesWithIdTypeSlug)

      const formattedData = {
        projectId,
        funnelId: id,
        domain: domainName,
        path,
        nodes: nodesArray,
        edges: edgesWithSlug,
        period: selectPeriod.id,
      }

      globalActions.analytics.showFunnelEditor(formattedData)
    }
  }, [funnel, funnelEditor?.nodes, funnelEditor?.edges, selectPeriod])

  return (
    <header
      className={cn(
        'bg-white rounded-md p-4 fixed w-[1376px] max-w-[95%] top-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center justify-between shadow-flow-header'
      )}
    >
      <div className='flex items-center justify-between w-full px-2'>
        <div className='flex gap-8'>
          <Link
            href={`/projects/${projectSlug}/funnels`}
            className='flex items-center gap-2 text-sm font-bold text-subtitle'
          >
            <Icons.Arrow className='stroke-subtitle' width={24} height={24} />{' '}
            {t('close')}
          </Link>

          <div className='w-[1px] bg-details-line'></div>

          <div>
            <p className='text-xs font-medium text-subtitle'>{t('title')}</p>
            <p className='text-heading font-bold text-[18px] leading-6'>
              {funnel?.name}
            </p>
          </div>
        </div>

        <div className='flex gap-8'>
          {(user.access?.features?.funnel_analytics || user?.access?.legacy) && (
            <>
              <div className='flex items-center gap-2'>
                <Switch
                  disabled={!isSuccess}
                  enabled={funnelEditor.showAnalytics}
                  onChange={(active) => {
                    funnelEditorActions.toggleAnalytics(active)
                  }}
                />
                <p className='text-subtitle text-sm'>{t('label')}</p>
              </div>
              <div className='w-[1px] bg-details-line'></div>
            </>
          )}

          <div className='flex gap-6'>
            {items.map(({ value, icon: Icon, onClick }) => (
              <button
                key={value}
                className={cn(
                  className.filter.default,
                  funnelEditor.filters.includes(value)
                    ? className.filter.active
                    : className.filter.inactive
                )}
                onClick={() => {
                  funnelEditorActions.toggleFilter(value)
                  onClick(funnelEditor.filters.includes(value))
                }}
              >
                {
                  <Icon
                    className={cn(
                      funnelEditor.filters.includes(value)
                        ? 'stroke-primary-max'
                        : 'stroke-text-lighter'
                    )}
                    width={24}
                    height={24}
                  />
                }
              </button>
            ))}
            <button
              onClick={() =>
                globalActions.modal.open({ id: Modals.FUNNEL_SETTINGS })
              }
            >
              {
                <Icons.Settings
                  className='stroke-text-lighter'
                  width={24}
                  height={24}
                />
              }
            </button>
          </div>

          <div className='w-[1px] bg-details-line'></div>

          <Avatar
            src={user.profile && user.profile.imageUrl}
            fallbackClassName='text-sm'
            className='w-[32px] h-[32px] min-w-[32px] min-h-[32px] border-2 border-neutral-300'
            alt='Foto do usuário'
          />
        </div>
      </div>
      <Transition
        show={funnelEditor.showAnalytics}
        className='transition-all duration-500 w-full'
        enterFrom='transform  opacity-0 max-h-0'
        enterTo='transform  opacity-100 max-h-96'
        leaveFrom='transform  opacity-100 max-h-96'
        leaveTo='transform  opacity-0 max-h-0'
      >
        <div className='flex justify-start w-full pt-10 pb-2'>
          <div className='w-full max-w-[216px] pl-2 mr-8'>
            <Select.Assembled
              icon={<IconsUi.FilterSelect />}
              initialSelectedItem={selectPeriod}
              items={filteredPeriods}
              onSelectedItemChange={e => setSelectPeriod(e.selectedItem)}
              placeholder='Selecione'
            />
          </div>
          <div className='w-full max-w-[204px]'>
            <div className='flex items-center gap-2 pb-1'>
              <p className='text-xs font-medium text-subtitle'>
                {t('Analytics.orders')}
              </p>
            </div>
            <div className='w-full flex gap-2'>
              <p className='text-heading font-semibold text-xl leading-6'>
                {formatter.number(analytics?.sales)}
              </p>
              <StatisticsBadge
                rate={analytics?.salesPercent}
                type={calculateBadgeType(analytics?.salesPercent)}
              />
            </div>
          </div>
          <div className='w-[1px] bg-details-line mr-6'></div>
          <div className='w-full max-w-[204px]'>
            <div className='flex items-center gap-2 pb-1'>
              <p className='text-xs font-medium text-subtitle'>
                {t('Analytics.invoicing')}
              </p>
            </div>
            <div className='w-full flex gap-2'>
              <p className='text-heading font-semibold text-xl leading-6'>
                {formatter.number(analytics?.revenue, {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </p>
              <StatisticsBadge
                rate={analytics?.revenuePercent}
                type={calculateBadgeType(analytics?.revenuePercent)}
              />
            </div>
          </div>
          <div className='w-[1px] bg-details-line mr-6'></div>
          <div className='w-full max-w-[204px]'>
            <div className='flex items-center gap-2 pb-1'>
              <p className='text-xs font-medium text-subtitle'>
                {t('Analytics.ticket')}
              </p>
            </div>
            <div className='w-full flex gap-2'>
              <p className='text-heading font-semibold text-xl leading-6'>
                {formatter.number(analytics?.averageTicket, {
                  style: 'currency',
                  currency: 'BRL',
                })}
              </p>
              <StatisticsBadge
                rate={analytics?.averageTicketPercent}
                type={calculateBadgeType(analytics?.averageTicketPercent)}
              />
            </div>
          </div>
          <div className='w-[1px] bg-details-line mr-6'></div>
          <div className='w-full max-w-[204px]'>
            <div className='flex items-center gap-2 pb-1'>
              <p className='text-xs font-medium text-subtitle'>
                {t('Analytics.leads')}
              </p>
            </div>
            <div className='w-full flex gap-2'>
              <p className='text-heading font-semibold text-xl leading-6'>
                {formatter.number(analytics?.leads)}
              </p>
              <StatisticsBadge
                rate={analytics?.leadsPercent}
                type={calculateBadgeType(analytics?.leadsPercent)}
              />
            </div>
          </div>
          <div className='w-[1px] bg-details-line mr-6'></div>
          <div className='w-full max-w-[204px]'>
            <div className='flex items-center gap-2 pb-1'>
              <p className='text-xs font-medium text-subtitle'>
                {t('Analytics.uniqueVisitors')}
              </p>
            </div>
            <div className='w-full flex gap-2'>
              <p className='text-heading font-semibold text-xl leading-6'>
                {formatter.number(analytics?.uniqueViews)}
              </p>
              <StatisticsBadge
                rate={analytics?.uniqueViewsPercent}
                type={calculateBadgeType(analytics?.uniqueViewsPercent)}
              />
            </div>
          </div>
        </div>
      </Transition>

      <SEO />
      <Script />
      <Settings />
    </header>
  )
}
