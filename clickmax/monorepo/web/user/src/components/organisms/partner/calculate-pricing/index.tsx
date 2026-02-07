import { Button } from '@clickmax/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Slider from '@/components/atoms/Slider'

interface CalculatePricingPrps {
  commission: number
}

export function CalculatePricing({ commission }: CalculatePricingPrps) {
  const { t: translations } = useTranslation()
  const t = translations('WelcomePartner', { returnObjects: true })

  const [totalPeoples, setTotalPeoples] = useState<number[]>([300])

  return (
    <div className="col-span-1 row-span-2 flex w-full flex-col items-center rounded-[14px] border border-white-1/5 bg-[url(/images/welcome-partner/bg-calculate.webp)] bg-white px-16 py-8 shadow-inner">
      <Icons.AccountingCalculatorCircle />
      <h2 className="mt-5 mb-12 w-full max-w-[15ch] text-center font-manrope font-medium text-[#1b0570] text-[28px] leading-tight">
        {t.SecondStep.text2}
      </h2>

      <span className="text-center font-bold font-manrope text-[#1b0570] text-[60px] leading-tight tracking-wide [text-wrap:_nowrap] max-md:text-4xl">
        R${' '}
        {((totalPeoples[0] ?? 0) * commission).toLocaleString('pt-br', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
      <span className="mt-3.5 mb-6 text-center font-manrope font-medium text-[#1b0570] text-xl uppercase leading-none max-md:text-sm">
        {totalPeoples[0]} {t.SecondStep.text3}
      </span>

      <div className="mb-14 flex w-full flex-col gap-3">
        <Slider
          className="h-1 w-full"
          classNameTrack="h-1"
          classNameThumb="w-4 h-4"
          classNameValue="hidden"
          value={totalPeoples}
          defaultValue={totalPeoples}
          handleValueChange={(value) => setTotalPeoples(value)}
          min={1}
          max={2000}
        />
        <div className="flex items-start justify-between">
          <span className="font-manrope font-normal text-[#350fc9] text-base leading-none max-md:text-sm">
            1
          </span>
          <span className="font-manrope font-normal text-[#350fc9] text-base leading-none max-md:text-sm">
            2000
          </span>
        </div>
      </div>

      <a href="#link-de-associado">
        <Button className="bg-[#b3ff53] text-[#350fc9]" size="large">
          {t.All.copyLink}
        </Button>
      </a>
    </div>
  )
}
