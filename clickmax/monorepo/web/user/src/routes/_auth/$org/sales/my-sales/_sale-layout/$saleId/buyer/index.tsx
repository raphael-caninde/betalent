import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useGetDetailsBuyerSaleQuery } from '@/services/payments/use-payment-query'

export const Route = createFileRoute('/_auth/$org/sales/my-sales/_sale-layout/$saleId/buyer/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Details.Buyer', { returnObjects: true })

  const { saleId, orgSlug } = useRouterHook()

  const { data } = useGetDetailsBuyerSaleQuery(saleId)

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <p className="font-semibold text-slate-12 text-xl">{t.buyer}</p>
        <div className="flex w-full flex-col gap-1">
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.name}</p>
            <Link
              to={`/${orgSlug}/leads/${data?.buyer?.leadId}`}
              className="flex w-full items-center gap-2"
            >
              <p className="font-semibold text-[#00AEFF] text-sm">{data?.buyer.name}</p>
            </Link>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.email}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.buyer.email}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.telephone}</p>
            <p className="font-semibold text-slate-12 text-sm">{`+${data?.buyer?.telephone?.countryCode} (${data?.buyer?.telephone?.areaCode}) ${data?.buyer?.telephone?.number}`}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.document}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.buyer.document}</p>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <p className="font-semibold text-slate-12 text-xl">{t.address}</p>
        <div className="flex w-full flex-col gap-1">
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.country}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.country}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.street}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.street}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.number}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.number}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.complement}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.complement}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.neighborhood}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.neighborhood}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.city}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.city}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.state}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.state}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.zipCode}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.address.zipCode}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
