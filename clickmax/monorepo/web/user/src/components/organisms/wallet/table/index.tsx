import { Skeleton } from '@clickmax/ui'
import { format } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import StatusBadge from '@/components/atoms/status-badge'
import PaginationStates from '@/components/molecules/pagination-states'
import Table from '@/components/molecules/table'
import NotFound from '@/components/organisms/wallet/table/not-found'
import { useSellerWithdrawsQuery } from '@/services/payments/use-payment-query'
import { formatCurrency } from '@/utils/format-currency'

export default function TableWithdraws() {
  const { t: translations } = useTranslation()
  const t = translations('Wallet.Table', { returnObjects: true })

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { data: listSellerWithdrawsData, isPending } = useSellerWithdrawsQuery({
    page,
    perPage,
  })

  const rows = listSellerWithdrawsData?.data?.map((sale) => [
    {
      item: (
        <div className="flex flex-col">
          <p className="min-w-[200px] font-normal text-neutral-900 text-xs">
            {format(sale.createdAt, 'dd/MM/yyyy')}
          </p>
          <p className="font-normal text-[#989EA4] text-xs">{format(sale.createdAt, 'hh:mm:ss')}</p>
        </div>
      ),
    },
    {
      item: (
        <div className="flex flex-col">
          <p className="font-normal text-neutral-900 text-xs">
            {format(sale.createdAt, 'dd/MM/yyyy')}
          </p>
          <p className="font-normal text-[#989EA4] text-xs">{format(sale.createdAt, 'hh:mm:ss')}</p>
        </div>
      ),
      className: 'justify-center ',
    },
    {
      item: (
        <p className="font-inter font-normal text-neutral-ultra-dark text-sm">
          {formatCurrency(sale.amount / 100 || 0)}
        </p>
      ),
      className: 'justify-center',
    },
    {
      item: (
        <p className="font-inter font-normal text-neutral-ultra-dark text-sm">
          {sale.isAutomatic ? t.method.automatic : t.method.manual}
        </p>
      ),
      className: 'justify-center',
    },
    {
      item: <StatusBadge status={sale.status}>{t.Status[sale.status]}</StatusBadge>,
      className: 'justify-center',
    },
  ])

  const columns = [
    {
      label: t.requestDate,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{t.requestDate}</p>,
      visible: true,
    },
    {
      label: t.transferDate,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{t.transferDate}</p>,
      visible: true,
      className: 'justify-center',
    },
    {
      label: t.price,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{t.price}</p>,
      visible: true,
      className: 'justify-center',
    },
    {
      label: t.method.type,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{t.method.type}</p>,
      visible: true,
      className: 'justify-center',
    },
    {
      label: t.invoice,
      column: <p className="font-inter font-semibold text-[#697077] text-sm">{t.invoice}</p>,
      visible: true,
      className: 'justify-center',
    },
  ]

  if (isPending) {
    return <Skeleton className="h-[400px] w-full rounded-[4px]" />
  }

  if (!listSellerWithdrawsData || listSellerWithdrawsData.data.length === 0) {
    return <NotFound />
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <Table columns={columns} rows={rows || []} />

      {listSellerWithdrawsData && listSellerWithdrawsData.data?.length > 0 && (
        <PaginationStates
          page={page}
          perPage={perPage}
          onChangePage={(pages) => setPage(pages)}
          onChangePerPage={(perPages) => setPerPage(perPages)}
          limitPages={listSellerWithdrawsData.meta?.countPages}
        />
      )}
    </div>
  )
}
