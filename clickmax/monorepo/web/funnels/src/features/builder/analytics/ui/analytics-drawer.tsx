import { Icons, Select } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useGetFunnelAnalyticsQuery } from '@/entities/analytics/model/use-get-funnel-analytics-query'
import { AnalyticsData } from '@/entities/analytics/ui/analyitics-data'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { delayRemoveSheet } from '@/shared/lib/delay'
import { Sheet, SheetContent, SheetHeader, SheetSubtitle, SheetTitle } from '@/shared/ui/sheet'

export const AnalyticsDrawer = NiceModal.create(() => {
  const { t } = useTranslation()
  const translations = t('replaceProduct', { returnObjects: true })
  const analyticsTranslations = t('analytics', { returnObjects: true })
  const commonTranslations = t('common', { returnObjects: true })

  const { visible, hide, remove, resolve } = useModal()

  const selectItems = [
    { id: '7d', value: analyticsTranslations.period.last7Days },
    { id: '15d', value: analyticsTranslations.period.last15Days },
    { id: '30d', value: analyticsTranslations.period.last30Days },
  ]

  const {
    snapshot: { analyticsMode, analyticsPeriod },
    actions: { toggleAnalyticsMode, setAnalyticsPeriod },
  } = useBuilder()

  const { data: funnel } = useFunnelQuery()

  const { data: analytics, isLoading } = useGetFunnelAnalyticsQuery(
    {
      domain: funnel!.domainName,
      funnelId: funnel!.id,
      path: funnel!.path,
      period: analyticsPeriod,
      projectId: funnel!.projectId,
    },
    analyticsMode,
  )

  function handleClose(shouldResolve?: boolean) {
    delayRemoveSheet(remove)
    if (shouldResolve) {
      resolve()
    }
    toggleAnalyticsMode()
    void hide()
  }

  return (
    <Sheet open={visible} onOpenChange={handleClose}>
      <SheetContent>
        <SheetHeader>
          <SheetSubtitle>{funnel?.name}</SheetSubtitle>
          <SheetTitle>{translations.title}</SheetTitle>
        </SheetHeader>
        <div className="flex w-full items-center gap-8 pt-10 pb-2">
          <div className="max-w-[216px]">
            <Select.Assembled
              selectedItem={selectItems.find((item) => item.id === analyticsPeriod)}
              icon={<Icons.FilterSelect />}
              items={selectItems}
              placeholder={commonTranslations.selectPlaceholder}
              onSelectedItemChange={({ selectedItem }) => setAnalyticsPeriod(`${selectedItem?.id}`)}
            />
          </div>
          <AnalyticsData
            title={analyticsTranslations.salesAmount}
            value={`${analytics?.sales || 0}`}
            percentage={analytics?.salesPercent || 0}
            className="border-gray-200 border-r"
            isLoading={isLoading}
          />
          <AnalyticsData
            title={analyticsTranslations.billing}
            value={`${analytics?.revenue || 0}`}
            percentage={analytics?.revenuePercent || 0}
            className="border-gray-200 border-r"
            isLoading={isLoading}
          />
          <AnalyticsData
            title={analyticsTranslations.averageTicket}
            value={`${analytics?.averageTicket || 0}`}
            percentage={analytics?.averageTicketPercent || 0}
            className="border-gray-200 border-r"
          />
          <AnalyticsData
            title={analyticsTranslations.leads}
            value={`${analytics?.leads || 0}`}
            percentage={analytics?.leadsPercent || 0}
            className="border-gray-200 border-r"
            isLoading={isLoading}
          />
          <AnalyticsData
            title={analyticsTranslations.uniqueVisitors}
            value={`${analytics?.uniqueViews || 0}`}
            percentage={analytics?.uniqueViewsPercent || 0}
            isLoading={isLoading}
          />
        </div>
      </SheetContent>
    </Sheet>
  )
})
