'use client'

import { RadioGroup as RadioGroupPrimitive } from '@headlessui/react'
import { Typography } from '../../atoms'
import { cn } from '@/utils/classnames'

export default function RadioGroup ({ onChange, itens, value, optionClass, itemsClass, textClass, children, className }) {
  return (
    <RadioGroupPrimitive defaultValue={1} value={value} onChange={onChange} className={cn('flex flex-col gap-8', className)}>
      {
        itens.map((value, index) => (
          <RadioGroupPrimitive.Option key={index} value={value.id} className={cn(optionClass || 'cursor-pointer')}>
            {({ checked }) => (
              <div>
                <div className={cn(itemsClass, 'flex gap-6')}>
                  <div className={cn('w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#D7D9DC] mt-[2px]', {
                    'border-primary-900': checked,
                  })}>
                    <span className='flex items-center justify-center w-5 h-5 rounded-full'>
                      <i className={cn('block w-[10px] h-[10px] rounded-full', checked && 'bg-primary-900')}></i>
                    </span>
                  </div>
                  <div className='w-full'>
                    <Typography.Body className={cn(textClass || 'text-[#374151]')}>{value.title}</Typography.Body>
                    {value.subtitle && <Typography.Body className='text-subtitle mt-1'>{value.subtitle}</Typography.Body>}
                  </div>
                  {checked && children}
                </div>
                {value.count && <span className="text-xs font-medium text-gray-700 px-2 py-1 border border-gray-300 rounded-lg">{value.count}</span>}
              </div>
            )}
          </RadioGroupPrimitive.Option>
        ))
      }
    </RadioGroupPrimitive>
  )
}
