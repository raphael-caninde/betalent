'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useState } from 'react'

import { Icons as IconsAtoms, Slider } from '@/components/atoms'

export function CalculatePricing ({ commission }) {
  const t = useTranslations('WelcomePartner')
  const [totalPeoples, setTotalPeoples] = useState(300)

  return (
    <div className='col-span-1 row-span-2 flex flex-col items-center w-full px-16 py-8 bg-white bg-[url(/images/welcome-partner/bg-calculate.webp)] rounded-[14px] shadow-inner border border-white-1/5'>
      <IconsAtoms.AccountingCalculatorCircle />
      <h2 className='text-center text-[#1b0570] text-[28px] font-medium font-manrope leading-tight max-w-[15ch] w-full mt-5 mb-12'>
        {t('SecondStep.text2')}
      </h2>

      <span className='text-center text-[#1b0570] max-md:text-4xl text-[60px] font-bold font-manrope tracking-wide leading-tight [text-wrap:_nowrap]'>
        R$ {(totalPeoples * commission).toLocaleString('pt-br', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
      </span>
      <span className='text-center text-[#1b0570] max-md:text-sm text-xl font-medium font-manrope uppercase leading-none mt-3.5 mb-6'>
        {totalPeoples} {t('SecondStep.text3')}
      </span>

      <div className='flex flex-col gap-3 w-full mb-14'>
        <Slider
          className='w-full h-1'
          classNameTrack='h-1'
          classNameThumb='w-4 h-4'
          classNameValue='hidden'
          value={totalPeoples}
          defaultValue={[totalPeoples]}
          handleValueChange={value => setTotalPeoples(value[0])}
          min={1}
          max={2000}
        />
        <div className='flex justify-between items-start'>
          <span className='text-[#350fc9] max-md:text-sm text-base font-normal font-manrope leading-none'>1</span>
          <span className='text-[#350fc9] max-md:text-sm text-base font-normal font-manrope leading-none'>2000</span>
        </div>
      </div>

      <a href='#link-de-associado'>
        <Button className='bg-[#b3ff53] text-[#350fc9]' size='large'>
          {t('All.copyLink')}
        </Button>
      </a>
    </div>
  )
}
