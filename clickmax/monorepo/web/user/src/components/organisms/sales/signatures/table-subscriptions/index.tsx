import type { GetSubscriptions2xxDataItem, GetSubscriptions2xxMeta } from '@clickmax/payments-sdk'
import { Dropdown } from '@clickmax/ui'
import { format } from 'date-fns'
import { useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import StatusBadgeSubscription, {
  type StatusBadgeSubscriptionProps,
} from '@/components/atoms/status-badge-subscription'
import Tooltip from '@/components/atoms/tooltip'
import PaginationStates from '@/components/molecules/pagination-states'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import { cn } from '@/shared/lib/classnames'
import {
  subscriptionFiltersActions,
  subscriptionFiltersStore,
} from '@/store/ducks/subscription-filters'
import { openCancelSubscriptionModal } from '@/store/modals/open-modals'
import { formatCurrency } from '@/utils/format-currency'

type TableSubscriptionsProps = {
  subscriptions: GetSubscriptions2xxDataItem[]
  meta?: GetSubscriptions2xxMeta
}

export default function TableSubscriptions({ subscriptions, meta }: TableSubscriptionsProps) {
  const { t: translations } = useTranslation()
  const tColumn = translations('Sales.Subscriptions.Table.Columns', { returnObjects: true })
  const tMenu = translations('Sales.Subscriptions.Menu', { returnObjects: true })
  const tSubscriptionType = translations('CreateProduct.TypeOfCharge', {
    returnObjects: true,
  })

  const { orgSlug } = useRouterHook()

  const { table } = useSnapshot(subscriptionFiltersStore)

  function menu(subscription: { id: string; name: string }) {
    return [
      {
        id: 'menu-cancel-subscription',
        action: () =>
          openCancelSubscriptionModal({
            info: {
              id: subscription.id,
              name: subscription.name,
            },
          }),
        href: null,
        label: tMenu.cancel,
        icon: Icons.Tags2,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
    ]
  }

  const rows = subscriptions?.map((subscription) => [
    {
      id: 1,
      item: (
        <StatusBadgeSubscription
          status={subscription.status as StatusBadgeSubscriptionProps['status']}
        />
      ),
      className: 'min-w-[130px] w-[130px] sm:sticky sm:left-0',
    },
    {
      id: 2,
      item: (
        <div className="flex w-full gap-2">
          <div className="w-full truncate">
            <Tooltip
              message={subscription.subscriber.name}
              side="top"
              delayDuration={100}
              className="w-min"
            >
              <p className="font-inter font-normal text-neutral-900 text-sm">
                {subscription.subscriber.name}
              </p>
            </Tooltip>
            <Tooltip
              message={subscription.subscriber.email}
              side="top"
              delayDuration={100}
              className="w-min"
            >
              <p className="font-inter font-normal text-[#989EA4] text-xs">
                {subscription.subscriber.email}
              </p>
            </Tooltip>
          </div>

          <Dropdown.Root>
            <Dropdown.Trigger
              disabled={subscription.status !== 'active'}
              className="disabled:cursor-not-allowed disabled:opacity-50"
            >
              <button
                type="button"
                onClick={(e) => e.stopPropagation()}
                className="h-7 cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5"
              >
                <Icons.Dots className="h-4 w-4 stroke-[#1f2123]" />
              </button>
            </Dropdown.Trigger>
            <Dropdown.Content
              arrowPadding={500}
              side="right"
              sideOffset={14}
              onKeyUp={(e) => e.stopPropagation()}
              className="z-[200] flex min-w-[250px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
            >
              {menu({
                id: subscription.id,
                name: subscription.plan,
              }).map((item) => {
                return (
                  <Dropdown.Item
                    key={item.id}
                    className="z-50 flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                    onSelect={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      if (item.action) {
                        void item.action()
                      }
                    }}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      if (item.action) {
                        void item.action()
                      }
                    }}
                    asChild
                  >
                    <div className="z-50 flex w-full items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center">
                        <item.icon
                          className={cn('h-4 w-4 stroke-[#697077]', {
                            'stroke-[#C5004C]': item.danger,
                          })}
                        />
                      </div>
                      <span
                        className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                          'text-[#C5004C]': item.danger,
                        })}
                      >
                        {item.label}
                      </span>
                      <span
                        className={cn(
                          'invisible font-inter font-medium text-[#84cc16] text-[10px]',
                          {
                            visible: item.extraShow,
                          },
                        )}
                      >
                        {item.extra}
                      </span>
                    </div>
                  </Dropdown.Item>
                )
              })}
              <Dropdown.Arrow className="fill-white" />
            </Dropdown.Content>
          </Dropdown.Root>
        </div>
      ),
      className: 'min-w-[300px] w-[300px] sm:sticky sm:left-[130px] sm:mr-1 sm:rounded-r-[4px]',
    },
    {
      id: 3,
      item: <p className="font-inter font-medium text-[#057BC7] text-xs">{subscription.code}</p>,
    },
    {
      id: 4,
      item: <p className="font-inter font-medium text-neutral-900 text-sm">{subscription.plan}</p>,
      className: 'min-w-[200px]',
    },
    {
      id: 5,
      item: (
        <p className="font-inter font-medium text-neutral-900 text-xs">
          {format(subscription.activationDate, 'dd/MM/yyyy')}
        </p>
      ),
      className: 'min-w-[180px]',
    },
    {
      id: 6,
      item: (
        <p className="text-center font-inter font-medium text-neutral-900 text-sm">
          {tSubscriptionType[subscription.frequency as keyof typeof tSubscriptionType]}
        </p>
      ),
    },
    {
      id: 7,
      item: (
        <p className="font-inter font-medium text-neutral-900 text-sm">
          {formatCurrency(subscription.price / 100)}
        </p>
      ),
    },
    {
      id: 8,
      item: (
        <p className="text-center font-inter font-medium text-neutral-900 text-sm">
          {subscription.purchaseCount}
        </p>
      ),
    },
    {
      id: 9,
      item: (
        <p className="font-inter font-medium text-neutral-900 text-sm">
          {subscription?.lastPurchase ? format(subscription.activationDate, 'dd/MM/yyyy') : '-'}
        </p>
      ),
    },
  ])

  const columns = [
    {
      label: tColumn.status,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.status}</p>,
      className: 'min-w-[130px] w-[130px] sm:sticky sm:left-0',
      visible: true,
      ignore: false,
    },
    {
      label: tColumn.subscriber,
      column: (
        <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.subscriber}</p>
      ),
      className: 'min-w-[300px] w-[300px] sm:sticky sm:left-[130px] sm:mr-1 sm:rounded-r-[4px]',
      visible: true,
      ignore: false,
    },
    {
      label: tColumn.code,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.code}</p>,
      visible: true,
    },
    {
      label: tColumn.plan,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.plan}</p>,
      className: 'min-w-[200px]',
      visible: true,
    },
    {
      label: tColumn.activationDate,
      column: (
        <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.activationDate}</p>
      ),
      className: 'min-w-[180px]',
      visible: true,
    },
    {
      label: tColumn.periodicity,
      column: (
        <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.periodicity}</p>
      ),
      visible: true,
    },
    {
      label: tColumn.value,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.value}</p>,
      visible: true,
    },
    {
      label: tColumn.numberPurchases,
      column: (
        <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.numberPurchases}</p>
      ),
      visible: true,
    },
    {
      label: tColumn.lastPurchase,
      column: (
        <p className="font-inter font-semibold text-[#697077] text-sm">{tColumn.lastPurchase}</p>
      ),
      visible: true,
    },
  ]

  const rowLinks = subscriptions?.map(
    (subscription) => `/${orgSlug}/sales/my-signatures/${subscription.id}`,
  )

  useEffect(() => {
    subscriptionFiltersActions.setColumns(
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
          id: columnTable.id,
          ...columnInfo,
          column: columnInfo?.column ?? '',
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
      <TablePrimitive
        columns={visibleColumns}
        rows={visibleRows || []}
        rowLinks={rowLinks}
        isCheckbox
      />

      {subscriptions && subscriptions?.length > 0 && (
        <PaginationStates
          page={table.page}
          perPage={table.perPage}
          onChangePage={(page) => subscriptionFiltersActions.setPagination(page)}
          onChangePerPage={(perPage) => subscriptionFiltersActions.setPerPage(perPage)}
          limitPages={meta?.countPages || 0}
        />
      )}
    </div>
  )
}
