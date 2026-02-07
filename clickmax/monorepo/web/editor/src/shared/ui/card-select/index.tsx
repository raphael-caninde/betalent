import React from 'react'
import { cn } from '@/shared/lib/classnames'

type CardItemProps = {
  icon: JSX.Element
  label: string
  value: string
}

type CardSelectProps = {
  options: CardItemProps[]
  value: string
  onSelect: (value: string) => void
}

export const CardSelect = ({ onSelect, options, value }: CardSelectProps) => {
  const handleChange = (newValue: string) => {
    const valueExists = options.some((option) => option.value === newValue)

    if (!valueExists) {
      return
    }

    onSelect(newValue)
    return
  }

  return (
    <div className="flex flex-row gap-4">
      {options.map((option) => (
        <button
          key={option.value}
          onClick={() => handleChange(option.value)}
          className={cn(
            'flex h-[130px] w-full flex-col items-center justify-center gap-[14px] rounded-2xl bg-gray-100 px-4 py-6',
            {
              'bg-white shadow-cardSelected outline-2 outline-gray-200': value === option.value,
            },
          )}
        >
          {React.cloneElement(option.icon, {
            className: cn(option.icon.props.className, {
              'text-gray-400': value !== option.value,
            }),
          })}
          <p
            className={cn('font-manrope font-medium text-gray-500 text-xs leading-[120%]', {
              'text-black-base': value === option.value,
            })}
          >
            {option.label}
          </p>
        </button>
      ))}
    </div>
  )
}
