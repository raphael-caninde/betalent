import { Combobox } from '@headlessui/react'
import { useState } from 'react'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface ComboboxSelectProps {
  placeholder?: string
  items?: { value: string }[]
  onChange?: (value: any) => void
  value?: any
  defaultValue?: string
  disabled?: boolean
  hasError?: boolean
}

export default function ComboboxSelect({
  placeholder,
  items = [],
  onChange,
  value: selectedValue,
  defaultValue,
  disabled,
  hasError,
}: ComboboxSelectProps) {
  const [query, setQuery] = useState('')

  const itemsFilter =
    query === ''
      ? items
      : items.filter((item) => {
          return item.value.toLowerCase().includes(query.toLowerCase())
        })

  return (
    <Combobox
      as="div"
      className="relative"
      value={selectedValue}
      onChange={onChange}
      onClose={() => setQuery('')}
      disabled={disabled}
    >
      <div className="relative">
        <Combobox.Input
          className={cn(
            'w-full rounded-full bg-white/5 py-[11px] pr-8 pl-6 text-black-base text-sm/6 shadow-box-shadow outline-none',
            hasError && 'border-error-max',
          )}
          displayValue={(item: { value: string } | string | undefined) =>
            typeof item === 'string' ? item : item?.value || ''
          }
          onChange={(event) => setQuery(event.target.value)}
          defaultValue={defaultValue}
          placeholder={placeholder}
        />
        <Combobox.Button className="group absolute inset-y-0 right-0 px-8">
          <Icons.ChevronDown width={10} height={10} className={cn('stroke-[#323232]')} />
        </Combobox.Button>
      </div>

      <Combobox.Options
        // anchor="bottom"
        // transition
        className={cn(
          'absolute z-50 max-h-44 w-full overflow-x-hidden rounded-lg bg-white p-1 shadow-box-shadow [--anchor-gap:var(--spacing-1)] empty:invisible',
          'transition duration-100 ease-in data-[leave]:data-[closed]:opacity-0',
        )}
      >
        {itemsFilter.map((item, index) => (
          <Combobox.Option
            key={`${item.value}-${index}`}
            value={item}
            className="group flex cursor-pointer select-none items-center gap-2 rounded-lg px-6 py-[11px] hover:bg-[#F0F2F8] data-[focus]:bg-white/10"
          >
            <div className="text-black-base text-sm/6">{item.value}</div>
          </Combobox.Option>
        ))}
      </Combobox.Options>
    </Combobox>
  )
}
