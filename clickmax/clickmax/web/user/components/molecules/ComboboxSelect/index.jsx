'use client'

import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { Combobox } from '@headlessui/react'
import { useState } from 'react'

export default function ComboboxSelect ({ placeholder, items = [], onChange, value: selectedValue, defaultValue, disabled, hasError }) {
  const [query, setQuery] = useState('')

  const itemsFilter =
    query === ''
      ? items
      : items.filter((item) => {
        return item.value.toLowerCase().includes(query.toLowerCase())
      })

  return (
    <Combobox as='div' className='relative' value={selectedValue} onChange={onChange} onClose={() => setQuery('')} disabled={disabled}>
      <div className="relative">
        <Combobox.Input
          className={cn(
            'w-full rounded-full border border-gray-400 bg-white/5 py-[11px] pr-8 pl-6 text-sm/6 text-black-base',
            'data-[focus]:outline-2 data-[focus]:-outline-offset-2 data-[focus]:outline-white/25',
            hasError && 'border-error-max'
          )}
          displayValue={item => item?.value}
          onChange={event => setQuery(event.target.value)}
          defaultValue={defaultValue}
          placeholder={placeholder}
        />
        <Combobox.Button className="group absolute inset-y-0 right-0 px-8">
          <Icons.ChevronDown width={10} height={10} className={cn('stroke-[#323232]')} />
        </Combobox.Button>
      </div>

      <Combobox.Options
        anchor="bottom"
        transition
        className={cn(
          'w-full absolute bg-white z-50 max-h-44 overflow-x-hidden rounded-lg border border-gray-400 p-1 [--anchor-gap:var(--spacing-1)] empty:invisible',
          'transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0'
        )}
      >
        {itemsFilter.map((item, index) => (
          <Combobox.Option
          key={`${item.value}-${index}`}
            value={item}
            className="group flex cursor-pointer hover:bg-[#F0F2F8] items-center gap-2 rounded-lg py-[11px] px-6 select-none data-[focus]:bg-white/10"
          >
            <div className="text-sm/6 text-black-base">{item.value}</div>
          </Combobox.Option>
        ))}
      </Combobox.Options>
    </Combobox>
  )
}
