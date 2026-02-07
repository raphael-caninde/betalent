'use client'

// import { ElevioTooltip } from '@/components/atoms'
import { globalStore } from '@/store'
import { analyticsActions } from '@/store/ducks/analytics'
import { cn } from '@/utils/classnames'
import {
  Badge,
  StatisticsBadge,
  ContextualBox,
  TableBox,
  Box,
  ListBox,
  StatisticsBox,
} from '@clickmax/ui'
import { useFormatter, useNow, useTranslations } from 'next-intl'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Body () {
  const t = useTranslations('Dashboard.Body')
  const router = useRouter()

  const {
    analytics: { dashboard: analytics },
  } = useSnapshot(globalStore)

  useEffect(() => {
    analyticsActions.resetList({ pages: 'dashboard' })
    analyticsActions.show({ pages: 'dashboard' })
  }, [])

  const format = useFormatter()
  const now = useNow()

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

  return (
    <>
      <div className='cards-container-cols-3'>
        <StatisticsBox.Assembled
          loading={analytics.firstLoading}
          badgeType={calculateBadgeType(analytics.data?.salesPercent || 0)}
          rate={analytics.data?.salesPercent || 0}
          subtitle={<p className='text-gray-500 font-medium text-xs'>{t('Cards.subtitle')}</p>}
          title={
            <div className='flex gap-1'>
              {t('Cards.title1')}
              {/* <ElevioTooltip side='right bottom' articleId={120} /> */}
            </div>
          }
          value={analytics.data?.sales || 0}
        />
        <StatisticsBox.Assembled
          loading={analytics.firstLoading}
          badgeType={calculateBadgeType(analytics.data?.leadsPercent || 0)}
          rate={analytics.data?.leadsPercent || 0}
          subtitle={<p className='text-gray-500 font-medium text-xs'>{t('Cards.subtitle')}</p>}
          title={
            <div className='flex gap-1'>
              {t('Cards.title2')}
              {/* <ElevioTooltip side='right bottom' openLauncherId={115} articleId={116} /> */}
            </div>
          }
          value={analytics.data?.leads || 0}
        />
        <StatisticsBox.Assembled
          loading={analytics.firstLoading}
          badgeType={calculateBadgeType(analytics.data?.revenuePercent || 0)}
          rate={analytics.data?.revenuePercent || 0}
          subtitle={<p className='text-gray-500 font-medium text-xs'>{t('Cards.subtitle')}</p>}
          title={
            <div className='flex gap-1'>
              {t('Cards.title3')}
              {/* <ElevioTooltip side='left' align='start' articleId={121} /> */}
            </div>
          }
          value={format.number(analytics.data?.revenue || 0, {
            style: 'currency',
            currency: 'BRL',
          })}
        />
      </div>

      <div className='flex justify-between mt-12 gap-6'>
        <div className='w-full'>
          <ListBox.Assembled
            emptyText={t('Pages.notFound')}
            loading={analytics.firstLoading}
            title={t('Pages.title')}
            items={
              analytics.list?.pages && analytics.list?.pages.length > 0
                ? analytics.list?.pages?.map((page, index) => {
                  const dateTime = new Date(page.updatedAt)

                  return (
                      <li
                        key={`${page.name}-${index}`}
                        className={cn(
                          'transition-colors hover:bg-gray-200 rounded-xl p-2',
                        )}
                      >
                        <a
                          href={`/projects/${page.projectSlug}/pages/${page.slug}/editor`}
                          className='flex justify-between gap-6'
                        >
                          <div className='flex items-start gap-6'>
                            <img
                              alt=''
                              className='h-[72px] w-[104px] rounded-lg object-cover'
                              src={
                                page.imageUrl || '/images/default-thumbnail.png'
                              }
                            />
                            <div>
                              <Box.ItemTitle className='text-sm font-semibold leading-none'>{page.name}</Box.ItemTitle>
                              <Box.ItemSubtitle className='pt-2 truncate leading-none'>
                                Projeto {page.projectName}
                              </Box.ItemSubtitle>
                            </div>
                          </div>
                          <Box.BodyText className='whitespace-nowrap'>
                            {format.relativeTime(dateTime, now)}
                          </Box.BodyText>
                        </a>
                      </li>
                  )
                })
                : []
            }
          />
        </div>
        <div className='w-full'>
          <ListBox.Assembled
            emptyText={t('Funnels.notFound')}
            loading={analytics.firstLoading}
            title={t('Funnels.title')}
            items={
              analytics.list?.funnels && analytics.list?.funnels.length > 0
                ? analytics.list?.funnels?.map((funnel, index) => {
                  const dateTime = new Date(funnel.updatedAt)

                  return (
                      <li
                        key={`${funnel.name}-${index}`}
                        className={cn(
                          'transition-colors hover:bg-gray-200 rounded-xl px-3 py-5',
                        )}
                      >
                        <a
                          href={`/projects/${funnel.projectSlug}/funnels/${funnel.path}/editor`}
                          className='flex items-start justify-between gap-6'
                        >
                          <div>
                            <Box.ItemTitle className='text-sm font-semibold leading-none'>{funnel.name}</Box.ItemTitle>
                            <Box.ItemSubtitle className='pt-2 truncate leading-none'>
                              Projeto {funnel.projectName}
                            </Box.ItemSubtitle>
                          </div>
                          <div className='flex items-center justify-end gap-6'>
                            <Badge
                            className='text-[9px] leading-none py-[7px] px-2'
                              colorScheme={funnel.active ? 'green' : 'red'}
                            >
                              {funnel.active
                                ? t('Funnels.active')
                                : t('Funnels.inactive')}
                            </Badge>
                            <Box.BodyText className='whitespace-nowrap'>
                              {format.relativeTime(dateTime, now)}
                            </Box.BodyText>
                          </div>
                        </a>
                      </li>
                  )
                })
                : []
            }
          />
        </div>
      </div>
      <div className='h-[480px] w-full mt-12'>
        <TableBox.Assembled
          loading={analytics.firstLoading}
          emptyText={t('Cloakers.notFound')}
          title={t('Cloakers.title')}
          columns={[
            {
              content: t('Cloakers.table1'),
            },
            {
              content: t('Cloakers.table2'),
            },
            {
              content: t('Cloakers.table3'),
            },
            {
              content: t('Cloakers.table4'),
            },
            {
              content: t('Cloakers.table5'),
            },
          ]}
          data={
            analytics?.list?.cloakers && analytics?.list?.cloakers.length > 0
              ? analytics.list?.cloakers?.map((cloaker) => {
                return {
                  cells: [
                    {
                      content: (
                          <a href={`/projects/${cloaker.projectSlug}/cloakers`}>
                            <p className='cm-box-item-title'>{cloaker.name}</p>
                            <p className='cm-box-item-subtitle flex gap-2'>
                              Projeto {cloaker.projectName}
                            </p>
                          </a>
                      ),
                    },
                    {
                      content: (
                          <a href={`/projects/${cloaker.projectSlug}/cloakers`}>
                            <p>{cloaker.total}</p>
                          </a>
                      ),
                    },
                    {
                      content: (
                          <a href={`/projects/${cloaker.projectSlug}/cloakers`}>
                            <p>{cloaker.allowed}</p>
                          </a>
                      ),
                    },
                    {
                      content: (
                          <a href={`/projects/${cloaker.projectSlug}/cloakers`}>
                            <p>{cloaker.blocked}</p>
                          </a>
                      ),
                    },
                    {
                      content: (
                          <a href={`/projects/${cloaker.projectSlug}/cloakers`}>
                            <StatisticsBadge
                              rate={cloaker.percent}
                              type={calculateBadgeType(cloaker.percent)}
                            />
                          </a>
                      ),
                    },
                  ],
                }
              })
              : []
          }
        />
      </div>
      <div className='flex justify-between mt-12 gap-6'>
        <div className='h-[243px] w-full max-w-[706px]'>
          <ContextualBox.Assembled
            cta={t('UpdateNotes.button')}
            loading={analytics.firstLoading}
            imagePath='/images/dashboard-notes.png'
            onCtaClick={() => {
              router.push('/changelog')
            }}
            subtitle={t('UpdateNotes.subtitle')}
            title={t('UpdateNotes.title')}
          />
        </div>
        {/* Será configurado um novo formulário (#marlos)
        <div className='h-[243px] w-full'>
          <ContextualBox.Assembled
            cta={t('Opinion.button')}
            loading={analytics.firstLoading}
            imagePath='/images/dashboard-opinion.png'
            onCtaClick={() => {
              window.open('https://fih9o593g1s.typeform.com/clickmax', '_blank')
            }}
            subtitle={t('Opinion.subtitle')}
            title={t('Opinion.title')}
          />
        </div> */}
      </div>
    </>
  )
}
