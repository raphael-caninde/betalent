import type { GetSubscriptionDetails2xxPurchasesItem } from '@clickmax/payments-sdk'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import StatusBadge, { type statusColors } from '@/components/atoms/status-badge'
import Tooltip from '@/components/atoms/tooltip'
import TablePrimitive from '@/components/molecules/table'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import { formatCurrency } from '@/utils/format-currency'
import { getPaymentIcon } from '@/utils/get-payment-method-icon'

type SubscriptionDetailTableProps = {
  purchases: GetSubscriptionDetails2xxPurchasesItem[]
}

export const SubscriptionDetailTable = ({ purchases }: SubscriptionDetailTableProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Sales.SubscriptionsDetails.PurchaseInfo', { returnObjects: true })
  const tMethods = translations('Sales.SubscriptionsDetails.PurchaseInfo.methods', {
    returnObjects: true,
  })

  const { openTooltip } = useCopyToClipboard()

  const columns = [
    {
      column: <div />,
      className: 'min-w-[50px] w-[50px] sm:sticky sm:left-0',
    },
    {
      column: <div className="flex cursor-pointer">{t.Columns.code}</div>,
      className: 'min-w-[230px] w-[230px] sm:sticky sm:left-0',
    },
    {
      column: <div className="flex cursor-pointer">{t.Columns.offer}</div>,
      className: 'min-w-[236px] w-[236px] sm:sticky sm:left-0',
    },
    {
      column: <div className="flex cursor-pointer">{t.Columns.created}</div>,
      className: 'min-w-[120px]',
    },

    {
      column: <div className="flex cursor-pointer">{t.Columns.sellValue}</div>,
      className: 'min-w-[140px]',
    },
    {
      column: <div className="flex cursor-pointer">{t.Columns.commision}</div>,
      className: 'min-w-[140px]',
    },
    {
      column: <div className="flex cursor-pointer">{t.Columns.method}</div>,
      className: 'min-w-[100px]',
    },
    {
      column: <div className="flex cursor-pointer">{t.Columns.status}</div>,
      className: 'min-w-[130px] justify-center',
    },
    {
      column: <div className="flex cursor-pointer" />,
      className: 'min-w-[60px] w-[60px]',
    },
  ]

  const rows = purchases.map((item, index) => {
    return [
      {
        item: <p>{index + 1}ª</p>,
        className: 'min-w-[50px] w-[50px] sm:sticky sm:left-0',
        ignore: false,
      },
      {
        item: (
          <Tooltip
            message={item.shortenCode}
            side="top"
            open={openTooltip[index]}
            delayDuration={100}
          >
            <p className="font-inter font-medium text-[#057BC7] text-xs">{item.shortenCode}</p>
          </Tooltip>
        ),
        className: 'min-w-[230px] w-[230px] sm:sticky sm:left-0',
        ignore: false,
      },
      {
        item: <p className="font-inter font-normal text-[#1F2123] text-sm">{item.offer}</p>,
        className: 'min-w-[236px] w-[236px] sm:sticky sm:left-0',
        ignore: false,
      },
      {
        item: (
          <div className="flex flex-col">
            <p className="font-inter font-normal text-[#1F2123] text-xs">
              {format(item.createdAt, ' dd/MM/yyyy')}
            </p>
            <p className="font-inter font-normal text-[#989EA4] text-xs">
              {format(item.createdAt, ' hh/mm/ss')}
            </p>
          </div>
        ),
        className: 'min-w-[120px]',
      },
      {
        item: (
          <p className="font-inter font-normal text-[#1F2123] text-sm">
            {formatCurrency(item.value / 100)}
          </p>
        ),
        className: 'min-w-[140px]',
      },
      {
        item: (
          <p className="font-inter font-normal text-[#78BB00] text-sm">
            {formatCurrency(item.commission / 100)}
          </p>
        ),
      },
      {
        item: (
          <Tooltip
            message={tMethods[item.method as keyof typeof tMethods] as string}
            side="top"
            open={openTooltip[index]}
            delayDuration={100}
          >
            <div className="flex min-w-max items-center gap-2">
              <p className="mx-auto">{getPaymentIcon(item.method, 24)}</p>
              <p className="inline-block">
                {tMethods[item.method as keyof typeof tMethods] as string}
              </p>
            </div>
          </Tooltip>
        ),
      },
      {
        item: (
          <StatusBadge
            className="mx-auto min-w-full px-1 text-center"
            status={item.status as keyof typeof statusColors}
          >
            {t.status[item.status as keyof typeof t.status]}
          </StatusBadge>
        ),
        className: 'min-w-[140px]',
      },
      {
        item: <div />,
        className: 'min-w-[60px] w-[60px]',
      },
    ]
  })

  return (
    <TablePrimitive
      columns={columns}
      rows={rows}
      classNameHeaderCell="first:w-[50px]"
      classNameBodyCell="first:w-[50px]"
      classNameBodyRow="bg-[#fcfcfdb3] shadow-table-header"
      classNameBody="gap-2"
    />
  )
}
