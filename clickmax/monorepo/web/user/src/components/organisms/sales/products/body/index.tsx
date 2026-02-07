import { Button, Input } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import FilterPopover from '@/components/molecules/filter-popover'
import { useDelayedLoading } from '@/hook/use-delayed-loading'
import { useSalesFilterRenderer } from '@/hook/use-sales-filters-render'
import { getDashboardMySalesQuery } from '@/services/payments/use-payment-query'
import { cn } from '@/shared/lib/classnames'
import {
  openOrganizeSalesColumnsDrawer,
  openSalesFiltersDrawer,
} from '@/store/drawers/open-drawers'
import {
  type SalesFilterKey,
  salesDrawerFiltersActions,
  salesDrawerFiltersStore,
} from '@/store/ducks/sales-drawer-filters'
import { closeLoadingOverlay, openLoadingOverlay } from '@/store/modals/open-modals'
import { cleanParams } from '@/utils/clean-params'
import { formatCurrency } from '@/utils/format-currency'
import { utcToLocalDate } from '@/utils/format-input-date'
import NotFound from '../not-found'
import Table from '../table'

interface FilterRendererProps {
  filterName: SalesFilterKey
}

function FilterRenderer({ filterName }: FilterRendererProps) {
  return useSalesFilterRenderer(filterName)
}

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Body', { returnObjects: true })
  const t1 = translations('Sales.Products', { returnObjects: true })
  const tFilters = translations('Sales.Products.Body.Filters', { returnObjects: true })
  const tTransactionRecurrence = translations('Sales.Products.TransactionRecurrenceOptions', {
    returnObjects: true,
  })

  const { salesFilters, activeFiltersCount, table } = useSnapshot(salesDrawerFiltersStore)

  const activeFilters = salesDrawerFiltersActions.getActiveFilters()

  const { data, isPending, isRefetching } = getDashboardMySalesQuery({
    ...cleanParams(salesFilters),
    page: table.page,
    perPage: table.perPage,
  })

  useDelayedLoading(isRefetching && !isPending, {
    delay: 1500,
    onShow: () => {
      openLoadingOverlay()
    },
    onHide: () => {
      closeLoadingOverlay()
    },
  })

  const getPeriodRange = (fromDate?: Date, toDate?: Date): string => {
    if (!fromDate && !toDate) return ''

    const parts = []

    if (fromDate instanceof Date && !Number.isNaN(fromDate.getTime()))
      parts.push(fromDate.toLocaleDateString('pt-BR'))
    if (toDate instanceof Date && !Number.isNaN(toDate.getTime()))
      parts.push(toDate.toLocaleDateString('pt-BR'))

    return parts.join(' - ')
  }

  const getValueRange = (fromValue?: number, toValue?: number): string => {
    if (!fromValue && !toValue) return ''

    const parts = []

    if (fromValue)
      parts.push(fromValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))
    if (toValue) parts.push(toValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))

    return parts.join(' - ')
  }

  const getSelectedFiltersQuantity = (quantity?: number): string => {
    if (!quantity) return ''
    return quantity > 1 ? `${quantity} ${tFilters.selecteds}` : `${quantity} ${tFilters.selected}`
  }

  const formatFilterValue = (name: SalesFilterKey, value: any): string => {
    if (name === 'transactionRecurrence')
      return tTransactionRecurrence[value as keyof typeof tTransactionRecurrence]
    if (typeof value === 'string') return value
    if (typeof value === 'number') return value.toString()
    if (Array.isArray(value)) return getSelectedFiltersQuantity(value.length)

    if (
      name === 'lastBuyPeriod' ||
      name === 'transactionPeriod' ||
      name === 'transactionPaidPeriod'
    ) {
      const fromKey = Object.keys(value).find((k) => /from$/i.test(k))
      const toKey = Object.keys(value).find((k) => /to$/i.test(k))

      if (fromKey && toKey) {
        const fromDate = utcToLocalDate(new Date(value[fromKey]))
        const toDate = utcToLocalDate(new Date(value[toKey]))
        return getPeriodRange(fromDate, toDate)
      }
    }

    if (name === 'valueOfLastPurchase') {
      return getValueRange(value.min, value.max)
    }
    return ''
  }

  const exportSalesList = async () => {
    try {
      const body = cleanParams(salesFilters)

      const response = await fetch(
        `${import.meta.env.VITE_PAYMENTS_API_BASE_URL}/dashboard/my-sales/csv`,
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
        throw new Error(`${response.statusText}`)
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'sales.csv'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error(error)
    }
  }

  if (isPending) {
    return (
      <div className="flex w-full flex-col gap-8">
        <div className="cards-container-cols-3">
          <Skeleton.Base className="h-[86px] w-full rounded-[4px]" />
          <Skeleton.Base className="h-[86px] w-full rounded-[4px]" />
          <Skeleton.Base className="h-[86px] w-full rounded-[4px]" />
        </div>
        <Skeleton.Table className="h-[600px] w-full rounded-[4px]" />
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
          <div className="flex flex-col gap-1">
            <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
              {data?.aggregations.totalNumberOfSales || 0}
            </span>
            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.totalSalesDescription}
            </p>
          </div>

          <div className="flex items-center justify-center rounded-full bg-[radial-gradient(51.57%_93.95%_at_69.21%_110.71%,rgba(254,255,228,0.20)_0%,rgba(212,255,0,0.00)_100%),linear-gradient(123deg,#FCFCFD_7.3%,#D9D9E0_83.58%)] p-1 opacity-55 bg-blend-normal">
            <div className="rounded-full border border-[rgba(255,255,255,0.10)] bg-[#FCFCFD] p-1 shadow-[inset_0px_1.5px_0px_0px_#FFF,0px_6px_12px_0px_rgba(28,32,36,0.08),0px_1px_4px_0px_rgba(28,32,36,0.15)]">
              <IconPhosphor.ChartLineUp width={16} height={16} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
          <div className="flex flex-col gap-1">
            <span className="font-bold font-plus-jakarta-sans text-[#1f2123] text-base leading-tight">
              {formatCurrency((data?.aggregations.totalSales ?? 0) / 100)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.totalSales}
            </p>
          </div>

          <div className="flex items-center justify-center rounded-full bg-[radial-gradient(51.57%_93.95%_at_69.21%_110.71%,rgba(254,255,228,0.20)_0%,rgba(212,255,0,0.00)_100%),linear-gradient(123deg,#FCFCFD_7.3%,#D9D9E0_83.58%)] p-1 opacity-55 bg-blend-normal">
            <div className="rounded-full border border-[rgba(255,255,255,0.10)] bg-[#FCFCFD] p-1 shadow-[inset_0px_1.5px_0px_0px_#FFF,0px_6px_12px_0px_rgba(28,32,36,0.08),0px_1px_4px_0px_rgba(28,32,36,0.15)]">
              <IconPhosphor.Eye width={16} height={16} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur">
          <div className="flex flex-col gap-1">
            <span className="font-bold font-plus-jakarta-sans text-[#78BB00] text-base leading-tight">
              {formatCurrency((data?.aggregations.totalSalesNetValue ?? 0) / 100)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.commissionsSales}
            </p>
          </div>

          <div className="flex items-center justify-center rounded-full bg-[radial-gradient(51.57%_93.95%_at_69.21%_110.71%,rgba(254,255,228,0.20)_0%,rgba(212,255,0,0.00)_100%),linear-gradient(123deg,#FCFCFD_7.3%,#D9D9E0_83.58%)] p-1 opacity-55 bg-blend-normal">
            <div className="rounded-full border border-[rgba(255,255,255,0.10)] bg-[#FCFCFD] p-1 shadow-[inset_0px_1.5px_0px_0px_#FFF,0px_6px_12px_0px_rgba(28,32,36,0.08),0px_1px_4px_0px_rgba(28,32,36,0.15)]">
              <IconPhosphor.Invoice width={16} height={16} />
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <div className="mb-4 flex w-full flex-col-reverse gap-4 sm:flex-row">
          <div className="relative flex w-full max-w-[260px]">
            <Input.Field
              placeholder={t.Filters.contactName}
              id="contactName"
              value={salesFilters.contactName}
              onChange={(e) => salesDrawerFiltersActions.set('contactName', e.target.value)}
              version="simple"
              className="rounded-full pl-9"
            />
            <Icons.Search className="-translate-y-1/2 absolute top-1/2 left-3 size-4 stroke-[#DEE0E2]" />
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-4">
            <Button
              className="flex items-center gap-2"
              size="small"
              variant="outlined"
              onClick={exportSalesList}
            >
              {t.exportCsv}
              <Icons.Download
                width={20}
                height={20}
                className="stroke-black-base transition-colors"
              />
            </Button>
            <Button
              className="flex items-center gap-2"
              size="small"
              variant="outlined"
              onClick={() => void openOrganizeSalesColumnsDrawer()}
            >
              {t.columns}
              <Icons.GridColumn
                width={20}
                height={20}
                className="stroke-black-base transition-colors"
              />
            </Button>
            <Button
              className="flex items-center gap-2"
              size="small"
              variant="outlined"
              onClick={() => void openSalesFiltersDrawer()}
            >
              <Icons.FiltersV2
                width={20}
                height={20}
                stroke={activeFiltersCount > 0 ? '#00AEFF' : '#1F2123'}
              />

              <span
                className={cn(
                  'font-inter font-normal text-xs leading-[150%]',
                  activeFiltersCount > 0 ? 'text-[#00AEFF]' : 'text-[#1F2123]',
                )}
              >
                {activeFiltersCount <= 0 && t.filters}
                {activeFiltersCount > 1 && `${activeFiltersCount} ${tFilters.activeFilters}`}
                {activeFiltersCount === 1 && `${activeFiltersCount} ${tFilters.activeFilter}`}
              </span>

              {activeFiltersCount > 0 && (
                <div className="flex items-center gap-[10px]">
                  <div className="flex h-5 w-[1px] rounded-full border border-[#0000000A]" />
                  <IconPhosphor.X
                    onClick={(e) => {
                      e.stopPropagation()
                      salesDrawerFiltersActions.reset()
                    }}
                    size={12}
                    weight="bold"
                    color={'#313335'}
                  />
                </div>
              )}
            </Button>
          </div>
        </div>

        {activeFiltersCount > 0 && (
          <div className="mb-4 flex justify-between rounded-lg bg-[rgba(255,255,255,0.32)] px-4 py-2">
            <div className="flex flex-wrap items-center gap-2">
              {activeFilters.map((filter) => {
                return (
                  <FilterPopover
                    key={filter.name}
                    name={tFilters[filter.name as keyof typeof tFilters] ?? filter.name}
                    value={formatFilterValue(filter.name, filter.value)}
                    onRemove={() => {
                      salesDrawerFiltersActions.resetFilter('salesFilters', filter.name)
                      salesDrawerFiltersActions.resetFilter('drawerFilters', filter.name)
                    }}
                  >
                    <FilterRenderer filterName={filter.name} />
                  </FilterPopover>
                )
              })}

              <div className="flex h-4 w-[1px] rounded-full border border-[#00000014]" />

              <Icons.FiltersV2
                width={16}
                height={16}
                stroke="#03A0F0"
                onClick={() => void openSalesFiltersDrawer()}
                className="cursor-pointer"
              />
            </div>

            <div className="flex items-center">
              <button
                type="button"
                onClick={() => salesDrawerFiltersActions.reset()}
                className="flex cursor-pointer whitespace-nowrap px-4 py-2 font-inter font-medium text-[#03A0F0] text-[10px] leading-[120%]"
              >
                {t1.resetFilter}
              </button>
            </div>
          </div>
        )}

        {data?.data.length === 0 ? <NotFound /> : <Table />}
      </div>
    </div>
  )
}
