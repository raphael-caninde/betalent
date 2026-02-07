'use client'

import React, { useEffect, useState } from 'react'

import { cn } from '@/utils/classnames'
import { Icons } from '@clickmax/ui'
import { useLocale } from '@/hooks'

const CheckboxGroupKyc = React.forwardRef(({ onChange, items, value }, ref) => {
  const [valueChecked, setValuesChecked] = useState()
  const { locale } = useLocale()

  useEffect(() => {
    setValuesChecked(value?.split(','))
  }, [value])

  return (
    <div
      ref={ref}
      className={cn(
        'grid grid-cols-1 gap-4 w-full',
        {
          'md:grid-cols-2': items?.length > 5
        }
      )}
    >
      {
        items.map((valueItem, index) => {
          const isChecked = valueChecked?.includes(valueItem.id)

          return (
            <div className="flex" key={index}>
              <input
                type="checkbox"
                name="test"
                checked={isChecked}
                value={valueItem.id}
                id={valueItem.id}
                className="w-0 h-0 hidden"
                onChange={() => {
                  onChange(valueItem.id)
                }}
              />

              <label
                className={cn(
                  'flex items-center justify-between gap-6 w-full py-[18px] px-5 bg-white border border-details-hover2 rounded-[50px] cursor-pointer',
                  {
                    'bg-details-hover2': isChecked
                  },
                )}
                htmlFor={valueItem.id}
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
              </label>
            </div>
          )
        })
      }
    </div>
  )
})
CheckboxGroupKyc.displayName = 'CheckboxGroupKyc'

export default CheckboxGroupKyc
