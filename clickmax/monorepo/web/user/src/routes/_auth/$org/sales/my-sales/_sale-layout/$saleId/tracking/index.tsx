import { createFileRoute } from '@tanstack/react-router'
import useRouterHook from '@/hook/use-router'
import { useGetDetailsUtmsSaleQuery } from '@/services/payments/use-payment-query'

export const Route = createFileRoute('/_auth/$org/sales/my-sales/_sale-layout/$saleId/tracking/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { saleId } = useRouterHook()

  const { data } = useGetDetailsUtmsSaleQuery(saleId)

  return (
    <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
      <p className="font-semibold text-slate-12 text-xl">UTMs</p>
      <div className="flex w-full flex-col gap-1">
        <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
          <p className="font-normal text-[#80838D] text-xs">UTM Source</p>
          <p className="font-semibold text-slate-12 text-sm">{data?.utms?.utmSource || '—'}</p>
        </div>
        <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
          <p className="font-normal text-[#80838D] text-xs">UTM Campaign</p>
          <p className="font-semibold text-slate-12 text-sm">{data?.utms?.utmCampaign || '—'}</p>
        </div>
        <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
          <p className="font-normal text-[#80838D] text-xs">UTM Medium</p>
          <p className="font-semibold text-slate-12 text-sm">{data?.utms?.utmMedium || '—'}</p>
        </div>
        <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
          <p className="font-normal text-[#80838D] text-xs">UTM Content</p>
          <p className="font-semibold text-slate-12 text-sm">{data?.utms?.utmContent || '—'}</p>
        </div>
        <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
          <p className="font-normal text-[#80838D] text-xs">UTM Term</p>
          <p className="font-semibold text-slate-12 text-sm">{data?.utms?.utmTerm || '—'}</p>
        </div>
      </div>
    </div>
  )
}
