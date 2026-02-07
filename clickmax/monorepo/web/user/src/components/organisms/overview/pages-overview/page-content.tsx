import type { GetMostAccessedSalesPages2xxPagesItem } from '@clickmax/crm-sdk'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { formatNumber } from '@/utils/format-number'

type PageContentProps = {
  page: GetMostAccessedSalesPages2xxPagesItem
}

function getNiceMaxValue(max: number, steps = 5) {
  const roughStep = max / (steps - 1)
  const pow = 10 ** Math.floor(Math.log10(roughStep))
  const niceStep = Math.ceil(roughStep / pow) * pow
  return niceStep * (steps - 1)
}

export function PageContent({ page: { monthlyViews } }: PageContentProps) {
  const {
    t: translations,
    i18n: { language },
  } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const maxCount = Math.max(...monthlyViews.map((m) => m.count))
  const steps = 6
  const maxY = useMemo(() => {
    return getNiceMaxValue(maxCount, steps)
  }, [maxCount, steps])
  const yIndicators = useMemo(() => {
    return Array.from({ length: steps }, (_, i) => {
      return Math.round(maxY - (maxY / (steps - 1)) * i)
    })
  }, [steps, maxY])

  return (
    <div className="flex min-h-[246px] w-full flex-col-reverse items-start gap-6 overflow-hidden backdrop-blur-sm sm:flex-row sm:rounded-xl sm:bg-white/80 sm:p-5 sm:shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)]">
      <div className="flex h-full w-full flex-1 flex-row-reverse gap-4 sm:flex-col sm:gap-0">
        <div className="relative flex w-full flex-1 flex-col items-end justify-between pr-4 pb-6 sm:flex-row sm:pr-0 sm:pb-0 sm:pl-12">
          <div className="absolute inset-0 z-[0] flex flex-row-reverse justify-between pr-4 sm:flex-col sm:p-0">
            {yIndicators.map((val) => (
              <div
                key={Math.random()}
                className={cn(
                  'flex w-px flex-col-reverse items-center justify-center gap-4 sm:w-full sm:flex-row sm:gap-0',
                  {
                    'items-start': val === 0,
                  },
                )}
              >
                <span
                  className={cn(
                    'font-inter font-medium text-[#60646C] text-[10px] leading-tight sm:w-full sm:max-w-12',
                    {
                      'w-px opacity-0 sm:leading-[0]': val === 0,
                    },
                  )}
                >
                  {formatNumber(language, val, {
                    notation: 'compact',
                  })}
                </span>

                <div className="h-full w-px flex-1 rounded-3xl border-[#E6E9E8] border-l border-dashed sm:h-px sm:w-full sm:border-t" />
              </div>
            ))}
          </div>
          {(monthlyViews || []).map((monthly) => (
            <div
              key={Math.random()}
              className="relative z-[1] flex h-full w-full flex-1 items-center justify-start sm:items-end sm:justify-center"
            >
              <div
                className="group relative hidden min-h-4/5 w-3 rounded-t-full bg-gradient-to-b from-teal-200 via-green-300 to-lime-300 shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.20),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.24)] sm:flex"
                style={{
                  height: `${(monthly.count / maxY) * 100}%`,
                }}
              >
                <div className="-translate-x-1/2 absolute top-0 left-1/2 hidden flex-col items-center gap-1.5 group-hover:flex">
                  <div className="flex w-fit min-w-[45px] flex-col items-center justify-center rounded-xl bg-white px-4 py-2 shadow-[0px_1px_2px_-2px_rgba(28,32,36,0.03),_inset_0px_1.2000000476837158px_0px_0px_rgba(255,255,255,1.00)] outline outline-[#F0F0F3] outline-offset-[-1px]">
                    <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-sm">
                      {formatNumber(language, monthly.count)}
                    </span>
                    <span className="font-inter font-medium text-[#80838D] text-[10px]">
                      {t.General.access}
                    </span>
                  </div>

                  <div className="h-1.5 w-1.5 rounded-full bg-transparent outline outline-[#F0F0F3] outline-offset-[-1px]" />
                </div>
              </div>
              <div
                className="flex h-3 w-full rounded-r-full bg-gradient-to-b from-teal-200 via-green-300 to-lime-300 shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(87,174,99,0.20),_inset_0.5px_1.5px_0px_0px_rgba(255,255,255,0.24)] sm:hidden"
                style={{
                  width: `${(monthly.count / maxY) * 100}%`,
                }}
              />
            </div>
          ))}
        </div>
        <div className="flex h-full w-4 flex-col justify-between pb-6 sm:h-10 sm:w-full sm:flex-row sm:pb-0 sm:pl-12">
          {(monthlyViews || []).map((monthly) => (
            <div key={Math.random()} className="flex flex-1 justify-center py-3">
              <span className="font-inter font-medium text-[#60646C] text-[10px] leading-tight [writing-mode:sideways-lr] sm:[writing-mode:lr]">
                {monthly.label}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden min-w-[239px]">
        <div className="hidden overflow-hidden rounded-lg bg-white/80 p-3.5 pb-0 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <img className="hidden" src="https://placehold.co/210x180" alt="" />
        </div>
      </div>
    </div>
  )
}
