import { Dropdown } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { Link, useNavigate } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import StatusBadge, { type statusColors } from '@/components/atoms/status-badge'
import Tooltip from '@/components/atoms/tooltip'
import TooltipContent from '@/components/atoms/tooltip-content'
import PaginationStates from '@/components/molecules/pagination-states'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import { getDashboardMySalesQuery } from '@/services/payments/use-payment-query'
import { cn } from '@/shared/lib/classnames'
import {
  salesDrawerFiltersActions,
  salesDrawerFiltersStore,
} from '@/store/ducks/sales-drawer-filters'
import { openRefundModal } from '@/store/modals/open-modals'
import { cleanParams } from '@/utils/clean-params'
import { formatCurrency } from '@/utils/format-currency'
import { getPaymentIcon } from '@/utils/get-payment-method-icon'

export default function Table() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Body', { returnObjects: true })
  const tMethods = translations('Sales.Products.Body.methods', { returnObjects: true })

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  const { salesFilters, table } = useSnapshot(salesDrawerFiltersStore)

  const { data } = getDashboardMySalesQuery({
    ...cleanParams(salesFilters),
    page: table.page,
    perPage: table.perPage,
  })

  const rows = data?.data?.map((sale) => [
    {
      id: 1,
      item: (
        <div className="flex w-full items-center justify-between">
          <Tooltip message={sale.shortenCode} side="top" delayDuration={100} className="w-min">
            <Link to={`/${orgSlug}/sales/my-sales/${sale.code}`}>
              <p className="truncate text-left text-[#03A0F0] uppercase">{sale.shortenCode}</p>
            </Link>
          </Tooltip>

          <Dropdown.Root>
            <Dropdown.Trigger>
              <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                <Icons.Dots className="h-4 w-4 stroke-[#1f2123]" />
              </div>
            </Dropdown.Trigger>
            <Dropdown.Portal>
              <Dropdown.Content
                arrowPadding={500}
                side="right"
                sideOffset={5}
                className="z-30 flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
              >
                {[
                  {
                    id: 'details',
                    action: () => {
                      navigate({
                        to: `/${orgSlug}/sales/my-sales/${sale.code}`,
                      })
                    },
                    label: t.details,
                    icon: Icons.Edit,
                    close: true,
                  },
                  {
                    id: 'refund',
                    action: () => {
                      void openRefundModal(sale.code)
                    },
                    label: t.refund,
                    icon: Icons.Refund,
                    close: true,
                  },
                ].map((item) => {
                  const Component = 'button'

                  const options = {
                    href: null,
                  }

                  return (
                    <Dropdown.Item
                      key={item.id}
                      className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                      onSelect={(e) => {
                        if (item.action) {
                          e.preventDefault()
                          void item.action()
                        }
                      }}
                      asChild
                    >
                      <Component
                        {...Object.fromEntries(
                          Object.entries(options).filter(([_, value]) => value !== null),
                        )}
                      >
                        <div className="flex h-6 w-6 items-center justify-center">
                          <item.icon className={cn('h-4 w-4 stroke-[#697077]')} />
                        </div>
                        <span className={cn('flex-1 text-left font-inter text-[#697077] text-sm')}>
                          {item.label}
                        </span>
                      </Component>
                    </Dropdown.Item>
                  )
                })}
                <Dropdown.Arrow className="fill-white" />
              </Dropdown.Content>
            </Dropdown.Portal>
          </Dropdown.Root>
        </div>
      ),
      className:
        'w-full min-w-[316px] border-[#EFF1F2] border-r-2 sm:sticky sm:left-0 sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      id: 2,
      item: (
        <Tooltip message={sale.offer} side="top" delayDuration={100} className="w-full">
          <p className="truncate text-[#1F2123] capitalize">{sale.offer}</p>
        </Tooltip>
      ),
      className: 'min-w-[200px] sm:rounded-l-[4px] pl-8',
    },
    {
      id: 3,
      item: (
        <div className="flex w-full flex-col gap-1 overflow-x-hidden">
          <Tooltip message={sale.buyer.name} side="top" delayDuration={100} className="w-full">
            <p className="truncate font-normal text-[#1F2123] text-sm">{sale.buyer.name}</p>
          </Tooltip>
          <Tooltip message={sale.buyer.email} side="top" delayDuration={100} className="w-full">
            <p className="truncate font-normal text-[#989EA4] text-xs">{sale.buyer.email}</p>
          </Tooltip>
        </div>
      ),
      className: 'min-w-[200px]',
    },
    {
      id: 4,
      item: (
        <div className="mx-auto flex flex-col items-center gap-1">
          <p className="font-normal text-[#1F2123] text-sm">
            {format(sale.createdAt, 'dd/MM/yyyy')}
          </p>
          <p className="font-normal text-[#989EA4] text-xs">{format(sale.createdAt, 'HH:mm:ss')}</p>
        </div>
      ),
      className: 'min-w-[192px]',
    },
    {
      id: 5,
      item: sale.offerTypeIsRecurrent ? (
        <Tooltip message={t.recurrence} side="top" delayDuration={100}>
          <p className="mx-auto flex min-w-max items-center gap-1 text-[#1F2123]">
            <IconPhosphor.ArrowsClockwise />
            {t.recurrence}
          </p>
        </Tooltip>
      ) : (
        <Tooltip message={t.unique} side="top" delayDuration={100}>
          <p className="mx-auto flex min-w-max items-center gap-1 text-[#1F2123]">
            <IconPhosphor.CheckCircle />
            {t.unique}
          </p>
        </Tooltip>
      ),
      className: 'min-w-[192px]',
    },
    {
      id: 6,
      item: <p className="mx-auto text-[#1F2123]">{formatCurrency(sale.saleValue / 100)}</p>,
      className: 'min-w-[192px]',
    },
    {
      id: 7,
      item: <p className="mx-auto text-[#78BB00]">{formatCurrency(sale.commission / 100)}</p>,
      className: 'min-w-[192px] justify-center',
    },
    {
      id: 8,
      item: (
        <p className="mx-auto text-[#78BB00]">{formatCurrency(sale.mainOfferNetValue / 100)}</p>
      ),
      className: 'min-w-[192px] justify-center',
    },
    {
      id: 9,
      item: (
        <TooltipContent
          content={
            <div className="flex flex-col gap-2">
              {sale.orderBumps?.length ? (
                sale.orderBumps.map((orderBump) => (
                  <div key={orderBump?.id} className="flex items-center justify-between gap-1">
                    <span className="font-bold text-sm">{orderBump?.name}:</span>
                    <span className="font-bold text-[#78BB00] text-sm">
                      {formatCurrency(orderBump.netValue / 100)}
                    </span>
                  </div>
                ))
              ) : (
                <span className="font-normal text-sm">{t.Table.notFoundOrderBumps}</span>
              )}
            </div>
          }
          side="top"
          className="min-h-min"
        >
          <p className="mx-auto text-[#78BB00]">
            {formatCurrency(
              (sale.orderBumps || []).reduce((acc, curr) => acc + curr.netValue, 0) / 100,
            )}
          </p>
        </TooltipContent>
      ),
      className: 'min-w-[192px] justify-center',
    },
    {
      id: 10,
      item: (
        <Tooltip
          message={tMethods[sale.paymentMethod as keyof typeof tMethods] as string}
          side="top"
          delayDuration={100}
          className="text-center"
        >
          <p className="text-center">{getPaymentIcon(sale.paymentMethod, 24)}</p>
        </Tooltip>
      ),
      className: 'min-w-[100px] justify-center',
    },
    {
      id: 11,
      item: <p className="text-center text-[#1F2123]">{sale.gateway}</p>,
      className: 'min-w-[120px] justify-center',
    },
    {
      id: 12,
      item: (
        <StatusBadge
          className="text-center text-[10px]"
          status={sale.status as keyof typeof statusColors}
        >
          {t.Table[sale.status]}
        </StatusBadge>
      ),
      className: 'min-w-[120px] justify-center',
    },
  ])

  const columns = [
    {
      label: t.Table.code,
      column: (
        <div className="flex cursor-pointer items-start text-left text-[#697077]">
          {t.Table.code}
        </div>
      ),
      visible: true,
      ignore: false,
      className:
        'w-full min-w-[316px] border-[#EFF1F2] border-r-2 sm:sticky sm:left-0 sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      label: t.Table.offer,
      column: <p className="text-[#697077]">{t.Table.offer}</p>,
      visible: true,
      ignore: false,
      className: 'max-w-[200px] min-w-[200px] sm:rounded-l-[4px] pl-8',
    },
    {
      label: t.Table.client,
      column: <p className="flex min-w-max cursor-pointer text-[#697077]">{t.Table.client}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[200px]',
    },
    {
      label: t.Table.createdAt,
      column: <div className="mx-auto flex cursor-pointer text-[#697077]">{t.Table.createdAt}</div>,
      visible: true,
      ignore: false,
      className: 'min-w-[192px]',
    },
    {
      label: t.Table.type,
      column: <div className="mx-auto flex cursor-pointer text-[#697077]">{t.Table.type}</div>,
      visible: true,
      ignore: false,
      className: 'min-w-[192px]',
    },
    {
      label: t.Table.totalSale,
      column: <p className="mx-auto text-[#697077]">{t.Table.totalSale}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[192px]',
    },
    {
      label: t.Table.totalLiquid,
      column: <p className="mx-auto text-[#697077]">{t.Table.totalLiquid}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[192px]',
    },
    {
      label: t.Table.coreOfferLiquid,
      column: <p className="mx-auto text-[#697077]">{t.Table.coreOfferLiquid}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[192px]',
    },
    {
      label: t.Table.orderBumpLiquid,
      column: <p className="mx-auto text-[#697077]">{t.Table.orderBumpLiquid}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[192px]',
    },
    {
      label: t.Table.method,
      column: <p className="mx-auto text-center text-[#697077]">{t.Table.method}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[100px]',
    },
    {
      label: t.Table.gateway,
      column: <p className="mx-auto text-[#697077]">{t.Table.gateway}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[120px]',
    },
    {
      label: t.Table.status,
      column: <p className="mx-auto text-[#697077]">{t.Table.status}</p>,
      visible: true,
      ignore: false,
      className: 'min-w-[120px]',
    },
  ]

  useEffect(() => {
    salesDrawerFiltersActions.setColumns(
      columns.map((column, index) => ({
        id: index + 1,
        label: column.label,
        visible: column.visible,
        ignore: column.ignore,
      })),
    )
  }, [])

  const visibleColumns = useMemo(() => {
    const filteredColumns = table.columns
      .filter((columnTable) => columnTable.visible)
      .map((columnTable) => {
        const columnInfo = columns.find((_column, index) => index + 1 === columnTable.id)
        return {
          ...columnTable,
          ...columnInfo,
        }
      })

    return filteredColumns.length > 1 ? filteredColumns : []
  }, [table.columns, columns])

  const visibleRows = useMemo(() => {
    const filteredRows = rows?.map((row) =>
      visibleColumns
        .map((visibleColumn) => row.find((rowItem) => rowItem.id === visibleColumn.id))
        .filter((item) => item !== undefined),
    )

    return visibleColumns.length !== 1 ? filteredRows : []
  }, [rows, visibleColumns])

  return (
    <div className="flex w-full flex-col gap-4">
      <TablePrimitive columns={visibleColumns} rows={visibleRows || []} />

      {data?.data && data?.data?.length > 0 && (
        <PaginationStates
          page={table.page}
          perPage={table.perPage}
          onChangePage={(page) => salesDrawerFiltersActions.setPagination(page)}
          onChangePerPage={(perPage) => salesDrawerFiltersActions.setPerPage(perPage)}
          limitPages={data?.meta?.countPages}
        />
      )}
    </div>
  )
}
