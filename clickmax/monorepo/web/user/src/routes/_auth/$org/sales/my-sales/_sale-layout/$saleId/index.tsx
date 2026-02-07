import { createFileRoute, Link } from '@tanstack/react-router'
import { addHours, format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import StatusBadge, { type statusColors } from '@/components/atoms/status-badge'
import useRouterHook from '@/hook/use-router'
import { useGetSaleDetailsQuery } from '@/services/payments/use-payment-query'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/sales/my-sales/_sale-layout/$saleId/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Details.Info', { returnObjects: true })

  const { saleId, orgSlug } = useRouterHook()

  const { data } = useGetSaleDetailsQuery(saleId)

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <p className="font-semibold text-slate-12 text-xl">{t.details}</p>
        <div className="flex w-full justify-between gap-1">
          <div className="flex w-full flex-col gap-1">
            <div className="grid min-h-[52px] w-full grid-cols-3 items-center rounded-lg bg-[#FCFCFDB2] px-6 py-3">
              <p className="font-normal text-[#80838D] text-xs">{t.status}</p>
              <StatusBadge status={data?.status as keyof typeof statusColors}>
                {t[data?.status as keyof typeof t]}
              </StatusBadge>
            </div>
            <div className="grid min-h-[52px] w-full grid-cols-3 items-center rounded-lg bg-[#FCFCFDB2] px-6 py-3">
              <p className="font-normal text-[#80838D] text-xs">{t.code}</p>
              <p className="min-w-max font-semibold text-slate-12 text-sm uppercase">
                {data?.shortenCode}
              </p>
            </div>
            <div className="grid min-h-[52px] w-full grid-cols-3 items-center rounded-lg bg-[#FCFCFDB2] px-6 py-3">
              <p className="font-normal text-[#80838D] text-xs">{t.coin}</p>
              <p className="font-semibold text-slate-12 text-sm">{data?.details.currency}</p>
            </div>
          </div>
          <div className="flex w-full flex-col gap-1">
            <div className="grid min-h-[52px] w-full grid-cols-3 items-center rounded-lg bg-[#FCFCFDB2] px-6 py-3">
              <p className="font-normal text-[#80838D] text-xs">{t.createdAt}</p>
              <p className="font-semibold text-slate-12 text-sm">
                {data?.details?.createdAt
                  ? format(addHours(new Date(data?.details?.createdAt), 3), 'dd/MM/yyyy HH:mm:ss')
                  : '—'}
              </p>
            </div>
            <div className="grid min-h-[52px] w-full grid-cols-3 items-center rounded-lg bg-[#FCFCFDB2] px-6 py-3">
              <p className="font-normal text-[#80838D] text-xs">{t.aprovedAt}</p>
              <p className="font-semibold text-slate-12 text-sm">
                {data?.details?.approvedAt
                  ? format(addHours(new Date(data?.details?.approvedAt), 3), 'dd/MM/yyyy HH:mm:ss')
                  : '—'}
              </p>
            </div>
            <div className="grid min-h-[52px] w-full grid-cols-3 items-center rounded-lg bg-[#FCFCFDB2] px-6 py-3">
              <p className="font-normal text-[#80838D] text-xs">{t.cancelledAt}</p>
              <p className="font-semibold text-slate-12 text-sm">
                {data?.details?.cancelledAt
                  ? format(addHours(new Date(data?.details?.cancelledAt), 3), 'dd/MM/yyyy HH:mm:ss')
                  : '—'}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <p className="font-semibold text-slate-12 text-xl">{t.products}</p>
        <div className="flex w-full flex-col gap-1">
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.product}</p>
            <Link to={`/${orgSlug}/products/my-products`}>
              <p className="font-semibold text-[#00AEFF] text-sm">{data?.product.name}</p>
            </Link>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.offer}</p>
            <Link to={`/${orgSlug}/products/my-products`}>
              <p className="font-semibold text-[#00AEFF] text-sm">{data?.product.offer}</p>
            </Link>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.offerValue}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {formatCurrency((data?.product?.price || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.type}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {data?.product.offerTypeIsRecurrent ? t.recurrence : t.unique}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.activationDate}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {' '}
              {data?.product?.approvalDate
                ? format(addHours(new Date(data?.product?.approvalDate), 3), 'dd/MM/yyyy HH:mm:ss')
                : '—'}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.lastInvoiceDate}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {' '}
              {data?.product?.lastPaymentDate
                ? format(
                    addHours(new Date(data?.product?.lastPaymentDate), 3),
                    'dd/MM/yyyy HH:mm:ss',
                  )
                : '—'}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.dueDay}</p>
            <p className="font-semibold text-slate-12 text-sm">{data?.product?.dueDay || '—'}</p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.productor}</p>
            <p className="font-semibold text-[#80838D] text-sm">{data?.product.producer}</p>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <p className="font-semibold text-slate-12 text-xl">{t.payment}</p>
        <div className="flex w-full flex-col gap-1">
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.formOfPayment}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {t[data?.payment.method as keyof typeof t]}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.offerValue}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {formatCurrency((data?.payment.offerPrice || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.installments}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {data?.payment.installments} x{' '}
              {formatCurrency((data?.payment.installmentValue || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.totalValue}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {formatCurrency((data?.payment.totalPaidByBuyer || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.baseValue}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {formatCurrency((data?.payment.baseValueForCommission || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.fees}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {formatCurrency((data?.payment.clickmaxFee || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.affiliationFees}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {formatCurrency((data?.payment.membershipFee || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.extraServices}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {formatCurrency((data?.payment.extraServices || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.totalLiquid}</p>
            <p className="font-semibold text-[#78BB00] text-sm">
              {formatCurrency((data?.payment.yourCommission || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.coreOfferLiquid}</p>
            <p className="font-semibold text-[#78BB00] text-sm">
              {formatCurrency((data?.payment.mainOfferNetValue || 0) / 100)}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.orderbumpLiquid}</p>
            <p className="font-semibold text-[#78BB00] text-sm">
              {formatCurrency(
                (data?.payment.orderBumps.reduce((acc, curr) => acc + curr.netValue, 0) || 0) / 100,
              )}
            </p>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-7 rounded-2xl p-4 pt-7 shadow-[inset_0px_3px_0px_0px_rgba(255,255,255,0.80)] [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa]">
        <p className="font-semibold text-slate-12 text-xl">{t.guarantee}</p>
        <div className="flex w-full flex-col gap-1">
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.activateDate}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {data?.product?.approvalDate
                ? format(
                    addHours(new Date(data?.warranty?.approvalDate ?? ''), 3),
                    'dd/MM/yyyy HH:mm:ss',
                  )
                : '—'}
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.warrantyPeriod}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {data?.warranty?.warrantyPeriodDays} Dias
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-baseline rounded-lg bg-[#FCFCFDB2] px-6 py-3">
            <p className="font-normal text-[#80838D] text-xs">{t.guaranteeValue}</p>
            <p className="font-semibold text-slate-12 text-sm">
              {t[data?.warranty?.warrantyStatus as keyof typeof t]}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
