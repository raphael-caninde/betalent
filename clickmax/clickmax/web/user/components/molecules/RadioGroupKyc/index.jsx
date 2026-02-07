'use client'

import { RadioGroup as RadioGroupPrimitive } from '@headlessui/react'
import { Icons } from '@clickmax/ui'
import React from 'react'

import { cn } from '@/utils/classnames'
import { useLocale } from '@/hooks'

const RadioGroupKyc = React.forwardRef(({ onChange, items, value }, ref) => {
  const { locale } = useLocale()

  return (
    <RadioGroupPrimitive
      ref={ref}
      value={value}
      onChange={onChange}
      className={cn(
        'grid grid-cols-1 gap-4 w-full',
        {
          'md:grid-cols-2': items?.length > 5
        }
      )}
    >
      {
        items.map((valueItem, index) => (
          <RadioGroupPrimitive.Option key={index} value={valueItem.id} className='cursor-pointer'>
            {({ active, checked }) => {
              const isChecked = active || checked

              return (
                <div
                  className={cn(
                    'flex items-center gap-6 py-[18px] px-5 bg-white border border-details-hover2 rounded-[50px]',
                    {
                      'bg-details-hover2': isChecked
                    },
                  )}
                >
                  <span className='flex-1 text-[#61666d] text-sm font-medium font-manrope leading-tight align-middle'>
                    {valueItem.answer[locale]}
                  </span>

                  <div className={cn('w-6 h-6 flex items-center justify-center rounded-full border border-[#D7D9DC] mt-[2px] bg-[#f0f2f8]', {
                    'border-[#4fa733] bg-[#4fa733]': isChecked,
                  })}>
                    <Icons.Check
                      className={cn(
                        'stroke-white w-4 h-4 hidden',
                        {
                          block: isChecked,
                        }
                      )}
                    />
                  </div>
                </div>
              )
            }}
          </RadioGroupPrimitive.Option>
        ))
      }
    </RadioGroupPrimitive>
  )
})
RadioGroupKyc.displayName = 'RadioGroupKyc'

export default RadioGroupKyc
