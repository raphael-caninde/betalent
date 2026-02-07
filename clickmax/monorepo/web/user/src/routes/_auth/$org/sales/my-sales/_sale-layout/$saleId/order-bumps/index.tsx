import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/molecules/empty-state'
import { Table } from '@/components/organisms/sale-details'
import useRouterHook from '@/hook/use-router'
import { useGetSaleDetailsQuery } from '@/services/payments/use-payment-query'

export const Route = createFileRoute(
  '/_auth/$org/sales/my-sales/_sale-layout/$saleId/order-bumps/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Details.Table', { returnObjects: true })

  const { saleId } = useRouterHook()
  const { data } = useGetSaleDetailsQuery(saleId)

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <div className="flex w-full flex-col gap-2">
          <p className="font-semibold text-slate-12 text-xl">{t.order}</p>
          <p className="font-medium text-[#80838D] text-sm">{t.description}</p>
        </div>

        {data?.payment.orderBumps?.length ? <Table /> : <EmptyState title={t.Empty.title} />}
      </div>
    </div>
  )
}
