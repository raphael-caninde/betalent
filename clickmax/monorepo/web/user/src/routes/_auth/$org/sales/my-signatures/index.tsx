import { Button, Skeleton } from '@clickmax/ui'
import { X } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import FilterPopover from '@/components/molecules/filter-popover'
import LayoutContainer from '@/components/molecules/layout-container'
import { TableBoxShadow } from '@/components/molecules/table/box-shadow'
import { FilterRenderer } from '@/components/organisms/sales/signatures/filter-renderer'
import { SignatureCardInfo } from '@/components/organisms/sales/signatures/signature-card-info'
import TableSubscriptions from '@/components/organisms/sales/signatures/table-subscriptions'
import { subscriptionDateFilters, subscriptionRangeFilters } from '@/constants/subscription-filters'
import useRouterHook from '@/hook/use-router'
import { useGetSubscriptions } from '@/services/payments/use-payment-query'
import { cn } from '@/shared/lib/classnames'
import { ArrowRotate, SubsCancel, SubsCheck, SubsClock } from '@/shared/ui/icons'
import { appToast } from '@/shared/ui/toast'
import {
  openOrganizeSubscriptionsColumnsDrawer,
  openSubscriptionsFiltersDrawer,
} from '@/store/drawers/open-drawers'
import {
  type DateFilterKey,
  type RangeFilterKey,
  type SubscriptionFilterKey,
  subscriptionFiltersActions,
  subscriptionFiltersStore,
} from '@/store/ducks/subscription-filters'
import { cleanParams } from '@/utils/clean-params'

export const Route = createFileRoute('/_auth/$org/sales/my-signatures/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Header', { returnObjects: true })
  const t2 = translations('Sales.Subscriptions.CardHeader', { returnObjects: true })
  const tTable = translations('Sales.Subscriptions.Table', { returnObjects: true })
  const tFilters = translations('Sales.Subscriptions.Filters', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <ArrowRotate className="h-4 w-4 self-end text-[#697077]" />,
      label: t.title,
      link: `/${orgSlug}/sales/my-signatures`,
    },
  ]

  const { filters, table } = useSnapshot(subscriptionFiltersStore)

  const activeFilters = subscriptionFiltersActions.getActiveFilters()

  const { data: subscriptionResponse, isPending } = useGetSubscriptions({
    ...cleanParams({
      ...filters,
      page: table.page,
      perPage: table.perPage,
    }),
  })

  const handleFilterRemove = (filterName: SubscriptionFilterKey) => {
    subscriptionFiltersActions.resetFilter('filters', filterName)
    subscriptionFiltersActions.resetFilter('drawerFilters', filterName)
  }

  const exportSubscriptionsList = async () => {
    try {
      const body = cleanParams(filters)
      const response = await fetch(
        `${import.meta.env.VITE_PAYMENTS_API_BASE_URL}/subscriptions/csv`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        },
      )

      if (!response.ok) {
        throw new Error(`Erro ao exportar CSV: ${response.statusText}`)
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'subscriptions.csv'
      document.body.appendChild(a)
      a.click()
      a.remove()

      window.URL.revokeObjectURL(url)
    } catch {
      appToast.error({
        title: tTable.Toast.exportError,
        description: tTable.Toast.exportErrorDescription,
      })
    }
  }

  const getPeriodRange = (fromDate?: Date, toDate?: Date): string => {
    if (!fromDate && !toDate) return ''

    const parts = []

    if (fromDate instanceof Date && !Number.isNaN(fromDate.getTime()))
      parts.push(fromDate.toLocaleDateString('pt-BR'))
    if (toDate instanceof Date && !Number.isNaN(toDate.getTime()))
      parts.push(toDate.toLocaleDateString('pt-BR'))

    return parts.join(' - ')
  }

  const getSelectedFiltersQuantity = (quantity?: number): string => {
    if (!quantity) return ''
    return quantity > 1 ? `${quantity} ${tFilters.selecteds}` : `${quantity} ${tFilters.selected}`
  }

  const getValueRange = (fromValue?: number, toValue?: number): string => {
    if (!fromValue && !toValue) return ''

    const parts = []

    if (fromValue)
      parts.push(fromValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))
    if (toValue) parts.push(toValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))

    return parts.join(' - ')
  }

  const formatFilterValue = (name: SubscriptionFilterKey, value: any): string => {
    if (name === 'transactionRecurrence')
      return tFilters[`${value}TransactionRecurrence` as keyof typeof tFilters] ?? value
    if (typeof value === 'string') return value
    if (typeof value === 'number') return value.toString()
    if (Array.isArray(value)) return getSelectedFiltersQuantity(value.length)

    if (subscriptionDateFilters.includes(name as DateFilterKey)) {
      const date = filters[name as DateFilterKey]
      return getPeriodRange(date?.from, date?.to)
    }

    if (subscriptionRangeFilters.includes(name as RangeFilterKey)) {
      const range = filters[name as RangeFilterKey]
      return getValueRange(range?.min, range?.max)
    }

    return ''
  }

  return (
    <LayoutContainer title={t.signatures} breadcrumb={breadcrumb}>
      <div className="flex flex-col gap-5 p-5">
        <div className="flex flex-wrap items-center gap-4 lg:flex-nowrap">
          <SignatureCardInfo
            title={t2.active}
            currentValue={subscriptionResponse?.totalValueSubscriptions || 0}
            signaturesNumber={subscriptionResponse?.totalSubscriptions || 0}
            icon={<SubsCheck />}
            isLoading={isPending}
          />
          <SignatureCardInfo
            title={t2.overdude}
            currentValue={subscriptionResponse?.totalValueDueSubscriptions || 0}
            signaturesNumber={subscriptionResponse?.totalDueSubscriptions || 0}
            icon={<SubsClock />}
            isLoading={isPending}
          />
          <SignatureCardInfo
            title={t2.cancelled}
            currentValue={subscriptionResponse?.totalValueCancelledSubscriptions || 0}
            signaturesNumber={subscriptionResponse?.totalCancelledSubscriptions || 0}
            icon={<SubsCancel />}
            isLoading={isPending}
          />
        </div>

        {isPending ? (
          <Skeleton className="h-[400px] w-full rounded-2xl" />
        ) : (
          <TableBoxShadow className="rounded-2xl p-4">
            <div className="mb-2 flex w-full justify-end gap-x-4">
              <Button
                variant="outlined"
                className="flex max-h-[40px] items-center gap-2"
                size="small"
                onClick={() => void exportSubscriptionsList()}
              >
                {tTable.exportCsv}
                <Icons.Download
                  width={20}
                  height={20}
                  className="stroke-black-base transition-colors"
                />
              </Button>
              <Button
                className="flex max-h-[40px] items-center gap-2"
                size="small"
                variant="outlined"
                onClick={() => void openOrganizeSubscriptionsColumnsDrawer()}
              >
                <Icons.GridColumn
                  width={16}
                  height={16}
                  className="stroke-black-base transition-colors"
                />
                {t.columns}
              </Button>
              <Button
                className="flex max-h-[40px] items-center gap-2"
                size="small"
                variant="outlined"
                onClick={() => void openSubscriptionsFiltersDrawer()}
              >
                <Icons.FiltersV2
                  width={16}
                  height={16}
                  stroke={subscriptionFiltersStore.activeFiltersCount > 0 ? '#00AEFF' : '#1F2123'}
                />
                <span
                  className={cn(
                    'font-inter font-normal text-xs leading-[150%]',
                    subscriptionFiltersStore.activeFiltersCount > 0
                      ? 'text-[#00AEFF]'
                      : 'text-[#1F2123]',
                  )}
                >
                  {subscriptionFiltersStore.activeFiltersCount <= 0 && t.filters}
                  {subscriptionFiltersStore.activeFiltersCount > 1 &&
                    `${subscriptionFiltersStore.activeFiltersCount} ${tFilters.activeFilters}`}
                  {subscriptionFiltersStore.activeFiltersCount === 1 &&
                    `${subscriptionFiltersStore.activeFiltersCount} ${tFilters.activeFilter}`}
                </span>

                {subscriptionFiltersStore.activeFiltersCount > 0 && (
                  <div className="flex items-center gap-[10px]">
                    <div className="flex h-5 w-[1px] rounded-full border border-[#0000000A]" />
                    <X
                      onClick={(e) => {
                        e.stopPropagation()
                        subscriptionFiltersActions.resetAllFilters()
                      }}
                      size={12}
                      weight="bold"
                      color={'#313335'}
                    />
                  </div>
                )}
              </Button>
            </div>

            {subscriptionFiltersStore.activeFiltersCount > 0 && (
              <div className="mb-4 flex w-full items-center justify-between rounded-lg bg-[#FFFFFF52] px-4 py-2">
                <div className="flex items-center gap-2">
                  {/* <span className="font-inter font-medium text-[#989EA4] text-[10px] leading-[120%]">
                      {translations('Sales.Subscriptions.Filters.showing', {
                        filtered: subscriptionResponse?.meta.totalFilteredItems,
                        total: subscriptionResponse?.meta.totalItems,
                      })}
                    </span> 

                    <div className="flex h-4 w-[1px] rounded-full border border-[#00000014]" /> */}

                  <div className="flex flex-wrap items-center gap-2">
                    {activeFilters.map((filter) => {
                      return (
                        <FilterPopover
                          key={filter.name}
                          name={tFilters[filter.name as keyof typeof tFilters] ?? filter.name}
                          value={formatFilterValue(filter.name, filter.value)}
                          onRemove={() => handleFilterRemove(filter.name)}
                        >
                          <FilterRenderer
                            filterName={filter.name}
                            filterContext="filters"
                            showLabel
                          />
                        </FilterPopover>
                      )
                    })}

                    <div className="flex h-4 w-[1px] rounded-full border border-[#00000014]" />

                    <Icons.FiltersV2
                      onClick={() => void openSubscriptionsFiltersDrawer()}
                      width={16}
                      height={16}
                      stroke={'#00AEFF'}
                      className="cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => subscriptionFiltersActions.resetAllFilters()}
                  className="flex cursor-pointer px-4 py-2 font-inter font-medium text-[#03A0F0] text-[10px] leading-[120%]"
                >
                  {tFilters.clearFiltersTable}
                </button>
              </div>
            )}

            {subscriptionResponse?.data?.length === 0 ? (
              <EmptyState title={tTable.empty} />
            ) : (
              <TableSubscriptions
                meta={subscriptionResponse?.meta}
                subscriptions={subscriptionResponse?.data || []}
              />
            )}
          </TableBoxShadow>
        )}
      </div>
    </LayoutContainer>
  )
}
