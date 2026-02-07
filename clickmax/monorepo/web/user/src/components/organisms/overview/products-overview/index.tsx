import { BadgeIcon, Button } from '@clickmax/ui'
import { FileArrowDown, Folders, Package } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import { useListTopSellingProductsQuery } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'

export function ProductsOverview() {
  const { t: translations } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { projectSlug, orgSlug } = useRouterHook()
  const { data: dataProductsOverview } = useListTopSellingProductsQuery({ projectSlug })

  const highestTotalSales = Math.max(
    ...(dataProductsOverview?.topProducts || []).map((product) => product.totalSales),
  )

  return (
    <div className="relative flex w-full flex-col gap-6 overflow-hidden rounded-2xl bg-[#F9F9FB] p-4 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm lg:flex-row lg:items-stretch">
      <div className="flex h-auto w-full flex-col gap-8 p-2 lg:h-full lg:w-auto lg:flex-1 xl:flex-none">
        <div className="flex items-center gap-4">
          <div className="inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
            <Folders className="size-4 text-[#D4FF00]" />
          </div>

          <span className="font-bold font-plus-jakarta-sans text-[#1C2024] text-base sm:text-xl">
            {t.General.products}
          </span>
        </div>

        <div className="flex w-full flex-wrap items-stretch gap-4">
          <div className="flex w-full min-w-[158px] flex-1 items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
            <div className="flex flex-1 flex-col gap-2">
              <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-lg">
                {dataProductsOverview?.totalProductsRegistered || 0}
              </span>
              <span className="font-inter font-normal text-[#989EA4] text-xs">
                {t.General.registeredProducts}
              </span>
            </div>

            <BadgeIcon>
              <FileArrowDown />
            </BadgeIcon>
          </div>

          <div className="flex w-full min-w-[158px] flex-1 items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
            <div className="flex flex-1 flex-col gap-2">
              <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-lg">
                {dataProductsOverview?.totalProductsSold || 0}
              </span>
              <span className="font-inter font-normal text-[#989EA4] text-xs">
                {t.General.productsSold}
              </span>
            </div>

            <BadgeIcon>
              <Package />
            </BadgeIcon>
          </div>
        </div>

        <Button size="small" asChild className="mt-auto hidden items-center gap-3 sm:flex">
          <Link to={`/${orgSlug}/products/my-products`}>
            <span className="mx-auto flex-1 text-center">{t.General.registerProduct}</span>
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      </div>

      <div className="relative flex w-full flex-1 flex-col gap-8 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] sm:px-8 sm:py-5">
        <span className="font-bold font-plus-jakarta-sans text-[#1C2024] text-base sm:text-lg">
          {t.General.bestSellingProducts}
        </span>

        {(dataProductsOverview?.topProducts || []).length ? (
          <div className="flex h-auto min-h-[340px] flex-col justify-between gap-4 sm:flex-row sm:gap-6">
            {dataProductsOverview?.topProducts.map((item) => {
              const percentage = ((item.totalSales || 0) / highestTotalSales) * 95

              return (
                <div
                  key={item.name}
                  className="group flex w-full flex-col-reverse items-center gap-2 sm:max-w-[calc(20%_-_24px)] sm:flex-col sm:gap-6"
                >
                  <div className="relative flex h-full min-h-4 w-full flex-1 after:absolute after:inset-0 after:hidden after:rounded-[20px] after:bg-gradient-to-b after:from-teal-200 after:via-green-300 after:to-lime-300 after:opacity-20 group-hover:after:block sm:min-h-0 sm:w-3/4 sm:max-w-24 sm:p-2">
                    <div className="relative flex h-full w-full overflow-hidden rounded-2xl after:absolute after:inset-0 after:z-0 after:bg-[repeating-linear-gradient(-45deg,_#E8E8EC,_#E8E8EC_3px,_transparent_3px,_transparent_10px)] after:opacity-80">
                      <div
                        className={cn(
                          'absolute right-0 bottom-0 left-0 z-[1] hidden rounded-2xl bg-gradient-to-b from-teal-200 via-green-300 to-lime-300 shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.40),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.60)] sm:block',
                          {},
                        )}
                        style={{
                          height: `${percentage.toFixed(1)}%`,
                        }}
                      />
                      <div
                        className={cn(
                          'absolute top-0 bottom-0 left-0 z-[1] block rounded-2xl bg-gradient-to-b from-teal-200 via-green-300 to-lime-300 shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.40),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.60)] sm:hidden',
                          {},
                        )}
                        style={{
                          width: `${percentage.toFixed(1)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex w-full flex-row-reverse items-center justify-between sm:flex-col">
                    <span className="min-w-fit truncate font-bold font-plus-jakarta-sans text-[#1F2123] text-xs leading-tight sm:text-base">
                      {formatCurrency(item.totalSales || 0)}
                    </span>
                    <Tooltip
                      className="w-auto max-w-full truncate"
                      message={item.name}
                      side="top"
                      delayDuration={100}
                    >
                      <span className="max-w-full truncate font-inter font-normal text-[#989EA4] text-xs leading-tight sm:text-sm">
                        {item.name}
                      </span>
                    </Tooltip>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <EmptyState title={t.General.topSellingNotFound} showImage={false}>
            <Button
              size="small"
              variant="outlined"
              asChild
              className="mt-auto flex w-full max-w-full items-center gap-3 sm:max-w-max"
            >
              <Link to={`/${orgSlug}/products/my-products`}>
                <span className="mx-auto flex-1 text-center">{t.General.registerProductNow}</span>
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                    <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
                  </div>
                </div>
              </Link>
            </Button>
          </EmptyState>
        )}
      </div>

      {Boolean(dataProductsOverview?.topProducts?.length) && (
        <Button
          size="small"
          asChild
          className="mt-auto flex w-full max-w-full items-center gap-3 sm:hidden"
        >
          <Link to={`/${orgSlug}/products/my-products`}>
            <span className="mx-auto flex-1 text-center">{t.General.registerProduct}</span>
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      )}
    </div>
  )
}
