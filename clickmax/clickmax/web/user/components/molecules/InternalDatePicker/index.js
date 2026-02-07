'use client'

import { cn } from '@/utils/classnames'
import { Icons } from '@clickmax/ui'
import { forwardRef } from 'react'

const InternalDatePicker = forwardRef(({ value, onClick, isOpen, error }, ref) => (
    <button type='button'
      className={cn('flex w-full items-center justify-between min-w-[170px] max-w-[170px] border border-gray-400 px-6 py-[10px] rounded-3xl gap-6',
        error && 'border-[#ff6964]'
      )}
      onClick={onClick}
      ref={ref}
    >
      {value
        ? (
          <p className="text-sm text-black-base leading-[150%]">{value}</p>
          )
        : (
          <div className='flex gap-5'>
            <p className="text-sm pl-[18px] text-black-base leading-[150%]">/</p>
            <p className="text-sm text-black-base leading-[150%]">/</p>
          </div>
          )
      }
      <Icons.ArrowDown className={cn('transition-all duration-300', { 'rotate-180': isOpen })} />
    </button>
))

InternalDatePicker.displayName = 'InternalDatePicker'

export { InternalDatePicker }
