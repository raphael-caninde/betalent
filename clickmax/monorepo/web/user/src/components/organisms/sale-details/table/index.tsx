import { Link } from '@tanstack/react-router'
import { addHours, format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import TablePrimitive from '@/components/molecules/table'
import useRouterHook from '@/hook/use-router'
import { useGetSaleDetailsQuery } from '@/services/payments/use-payment-query'
import { formatCurrency } from '@/utils/format-currency'

export default function Table() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Details', { returnObjects: true })

  const { saleId, orgSlug } = useRouterHook()
  const { data } = useGetSaleDetailsQuery(saleId)

  const rows = data?.payment.orderBumps?.map((orderBump) => [
    {
      id: 1,
      item: (
        <Link to={`/${orgSlug}/products/product/${orderBump.id}`}>
          <p className="truncate text-left text-[#03A0F0] uppercase">{orderBump.name}</p>
        </Link>
      ),
    },
    {
      id: 2,
      item: (
        <div className="flex flex-col gap-1">
          <p className="font-normal text-[#1F2123] text-sm">
            {format(data?.details?.createdAt, 'dd/MM/yyyy')}
          </p>
          <p className="font-normal text-[#989EA4] text-xs">
            {format(addHours(new Date(data?.details?.createdAt), 3), 'HH:mm:ss')}
          </p>
        </div>
      ),
    },
    {
      id: 3,
      item: <p className="text-[#1F2123]">{formatCurrency(orderBump.value / 100)}</p>,
    },
    {
      id: 4,
      item: <p className="text-[#78BB00]">{formatCurrency(orderBump.netValue / 100)}</p>,
    },
  ])

  const columns = [
    {
      label: t.Table.offer,
      column: <div className="flex cursor-pointer text-[#697077]">{t.Table.offer}</div>,
      visible: true,
      ignore: false,
    },
    {
      label: t.Table.createdAt,
      column: <div className="flex cursor-pointer text-[#697077]">{t.Table.createdAt}</div>,
      visible: true,
      ignore: false,
    },
    {
      label: t.Table.price,
      column: <p className="text-[#697077]">{t.Table.price}</p>,
      visible: true,
      ignore: false,
    },
    {
      label: t.Table.orderBumpLiquid,
      column: <p className="text-[#697077]">{t.Table.orderBumpLiquid}</p>,
      visible: true,
      ignore: false,
    },
  ]

  return <TablePrimitive columns={columns} rows={rows || []} />
}
