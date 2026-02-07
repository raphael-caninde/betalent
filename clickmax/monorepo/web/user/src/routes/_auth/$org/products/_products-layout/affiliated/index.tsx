import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import StatusBadge from '@/components/atoms/status-badge'
import Tooltip from '@/components/atoms/tooltip'
import AffiliatedNotFound from '@/components/organisms/products/affiliated-not-found'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import { useAffiliatedProductsQuery } from '@/services/affiliates/use-affiliates-query'
import { extractInitials } from '@/utils/extractInitials'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/products/_products-layout/affiliated/')({
  component: Affiliates,
})

function Affiliates() {
  const { t: translations } = useTranslation()
  const t = translations('Affiliates.Body', { returnObjects: true })

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const publicEnvPayments = import.meta.env.VITE_PAYMENTS_BASE_URL

  const { data: affiliates, isLoading } = useAffiliatedProductsQuery()

  return (
    <div className="h-auto max-h-fit w-full rounded-lg bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      {isLoading ? (
        <Skeleton.Table className="h-[400px] w-full rounded-[4px]" />
      ) : affiliates && affiliates.length > 0 ? (
        <div className="flex w-full flex-col gap-2">
          {affiliates.map((item, index) => (
            <div
              key={item.hash}
              className="flex w-full justify-between gap-2 rounded-lg bg-[#FCFCFDB2] p-6 shadow-box-shadow"
            >
              <div className="flex items-center gap-[25px]">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#EFF1F2]">
                  <p className="font-bold text-[#60646C] text-xl uppercase leading-none">
                    {extractInitials(item.productName)}
                  </p>
                </div>
                <p className="font-semibold text-black-base text-lg leading-none">
                  {item.productName}
                </p>
                {item.originalOfferStatus !== 'approved' && (
                  <StatusBadge status={'inactive'} className="text-white">
                    {t.inactive}
                  </StatusBadge>
                )}
              </div>

              <div className="flex justify-between gap-10">
                <div className="flex min-w-max flex-col gap-2">
                  <p className="font-semibold text-gray-600 text-sm">{t.total}</p>
                  <p className="font-semibold text-sm text-success-ultra">
                    {formatCurrency(item?.totalSales / 100 || 0)}
                  </p>
                </div>

                <div className="flex min-w-max flex-col gap-2">
                  <p className="font-semibold text-gray-600 text-sm">{t.commission}</p>
                  <p className="font-semibold text-black-base text-sm">{item?.commission}%</p>
                </div>
                <div className="flex w-full flex-col gap-2">
                  <p className="font-semibold text-[#697077] text-sm">{t.checkout}</p>
                  <div className="flex w-full gap-1">
                    <Tooltip message={t.copyLink} side="bottom" open={openTooltip[index] || false}>
                      <Icons.Copy
                        width={16}
                        height={16}
                        className="cursor-pointer stroke-[#03A0F0]"
                        onClick={() =>
                          handleTooltipCopy(
                            `${publicEnvPayments}/${item?.offerHash}?a=${item?.hash}`,
                            index,
                          )
                        }
                      />
                    </Tooltip>
                    <a
                      href={`${publicEnvPayments}/${item?.offerHash}?a=${item?.hash}`}
                      target="_blank"
                      className="max-w-[200px] truncate font-normal text-[#03A0F0] text-xs"
                      rel="noreferrer"
                    >{`${publicEnvPayments}/${item?.offerHash}?a=${item?.hash}`}</a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AffiliatedNotFound />
      )}
    </div>
  )
}
