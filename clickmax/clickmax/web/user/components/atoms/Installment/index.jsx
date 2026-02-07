'use client'

import { useState } from 'react'
import { cn } from '@/utils/classnames'
import { useFormatter, useTranslations } from 'next-intl'
import { calculeMonthInterest } from '@/utils/calculeMonthInterest'

export default function Installment ({ price, currency, maxInstallment, defaultSelectedInstallment, onSelectedItemChange }) {
  const t = useTranslations('Components.Installment')
  const formatter = useFormatter()

  const [activeItem, setActiveItem] = useState(defaultSelectedInstallment)

  const handleSelect = (value) => {
    setActiveItem(value)
    if (onSelectedItemChange) {
      onSelectedItemChange(value)
    }
  }

  return (
    <div className="w-full flex items-center gap-2 pb-[146px]">
      {Array.from({ length: maxInstallment }, (_, index) => {
        const value = index + 1

        return (
          <div
            key={value}
            className={cn(
              'group relative w-[48px] h-[48px] rounded-full cursor-pointer flex items-center justify-center',
              activeItem === value
                ? 'bg-primary-800 text-white'
                : value < activeItem
                  ? 'text-primary-800'
                  : 'text-gray-500'
            )}
            onClick={() => handleSelect(value)}
          >
            <p className={cn('text-base font-medium')}>
              {value}x
            </p>
            {
              price && (
                <div className='hidden group-hover:flex absolute w-[167px] h-[59px] top-[78px] rounded-2xl bg-gray-100 items-center justify-center text-center'>
                  <p className='text-xs font-medium text-primary-800'>{value}x de {formatter.number(calculeMonthInterest(price, value) / 100, {
                    style: 'currency',
                    currency,
                  })} <br /> {t('interestFree')}</p>
                </div>
              )
            }
          </div>
        )
      }
      )}
    </div>
  )
}
