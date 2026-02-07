'use client'

import { cn } from '@/utils/classnames'
import { forwardRef } from 'react'
import { Icons, Popover } from '@/components/atoms'
import { useTranslations } from 'next-intl'

const options = [
  { value: '{firstName}', label: 'tOptions.firstName' },
  { value: '{lastName}', label: 'tOptions.lastName' },
  { value: '{fullName}', label: 'tOptions.fullName' },
  { value: '{email}', label: 'tOptions.email' },
  { value: '{phone}', label: 'tOptions.phone' },
]

const DynamicFieldPopoverContent = forwardRef(({ className, children, ...props }, ref) => {
  const t = useTranslations('Shared.DynamicField')

  return (
    <Popover.PopoverContent className={cn('p-0', className)} ref={ref} {...props}>
      <Popover.PopoverHeader>
        <Popover.PopoverHeaderTitle>{t('title')}</Popover.PopoverHeaderTitle>
      </Popover.PopoverHeader>

      {children}
    </Popover.PopoverContent>
  )
})

DynamicFieldPopoverContent.displayName = 'DynamicFieldPopoverContent'

const DynamicFieldOptionList = forwardRef(({ onSelectOption, className }, ref) => (
  <ul ref={ref} className={cn('divide-y px-5', className)}>
    {options.map(option => (
      <li key={option.value} className='py-1'>
        <button
          onClick={e => onSelectOption?.(option, e)}
          className='flex w-full items-center gap-4 rounded-lg px-3 py-3 transition hover:cursor-pointer hover:bg-gray-base'
        >
          <Icons.TextInput className='stroke-gray-400' width={20} height={20} />

          <span className='font-manrope text-xs font-medium leading-[14.4px] text-black-base'>
            {option.label}
          </span>
        </button>
      </li>
    ))}
  </ul>
))

DynamicFieldOptionList.displayName = 'DynamicFieldOptionList'

export { DynamicFieldOptionList, DynamicFieldPopoverContent }
