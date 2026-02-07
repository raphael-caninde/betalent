import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Skeleton from '@/components/atoms/skeleton'
import CoproducerNotFound from '@/components/organisms/products/coproducer-not-found'
import { useCoProductsQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { extractInitials } from '@/utils/extractInitials'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/products/_products-layout/coproducer/')({
  component: CoProducer,
})

function CoProducer() {
  const { t: translations } = useTranslation()
  const t = translations('Product.List', { returnObjects: true })
  const typesTranslations = translations('Product.Types', {
    returnObjects: true,
  })

  const { data: user, isLoading: isUserLoading } = useUserQuery()

  const { data: coproducts, isLoading: isCoProductsLoading } = useCoProductsQuery()

  const isLoading = isUserLoading || isCoProductsLoading

  return (
    <div className="h-auto max-h-fit w-full rounded-lg bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      {isLoading ? (
        <Skeleton.Table className="h-[400px] w-full rounded-[4px]" />
      ) : user?.profile.flags?.coproductEnabled && coproducts && coproducts.length > 0 ? (
        <div className="flex w-full flex-col gap-2">
          {coproducts.map((item) => (
            <div
              className="flex w-full justify-between rounded-lg bg-[#FCFCFDB2] p-6 shadow-box-shadow"
              key={item.name}
            >
              <div className="flex items-center gap-[25px]">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-[#EFF1F2]">
                  <p className="font-bold text-primary-800 text-xl uppercase leading-none">
                    {extractInitials(item.name)}
                  </p>
                </div>
                <p className="font-semibold text-black-base text-lg leading-none">{item.name}</p>
              </div>
              <div className="flex w-full max-w-fit justify-end gap-6">
                <div className="flex w-full flex-col gap-2">
                  <p className="min-w-max font-semibold text-[#697077] text-sm">{t.typeProduct}</p>
                  <p className="font-normal text-[#60646C] text-xs">
                    {typesTranslations[item?.type as keyof typeof typesTranslations]}
                  </p>
                </div>
                <div className="flex w-full flex-col gap-2">
                  <p className="font-semibold text-[#697077] text-sm">{t.productValue}</p>
                  <div className="flex">
                    <div className="flex items-center gap-4">
                      <p
                        className={cn(
                          'font-normal text-xs',
                          (item?.newPrice ?? 0) > 0 ? 'line-through' : 'text-[#60646C]',
                        )}
                      >
                        {formatCurrency(item?.originalPrice / 100)}
                      </p>
                      {(item?.newPrice ?? 0) > 0 && (
                        <p className="font-normal text-[#60646C] text-xs">
                          {formatCurrency((item?.newPrice ?? 0) / 100)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <CoproducerNotFound />
      )}
    </div>
  )
}
