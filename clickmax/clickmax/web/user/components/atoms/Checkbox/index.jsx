'use client'
import { cn } from '@/utils/classnames'
import * as PrimitiveCheckbox from '@radix-ui/react-checkbox'
import { useId } from 'react'

/**
 * @param {{
 *  label: React.ReactNode,
 *  id?: string,
 *  checked?: boolean,
 *  defaultChecked?: boolean,
 *  onCheckedChange?: (boolean: boolean) => void
 *  disabled?: boolean,
 *  containerClass?: string,
 *  checkboxClass?: string,
 *  labelClass?: string
 * }} props
 */
export default function Checkbox ({ checked, defaultChecked, onCheckedChange, disabled, label, id = 'checkbox', containerClass, checkboxClass, labelClass }) {
  const scope = useId()

  const scopedId = `${id}-${scope}`

  return (
    <div className={cn('flex items-center gap-2', containerClass)}>
      <PrimitiveCheckbox.Root
        disabled={disabled}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        className={cn('flex h-6 w-6 appearance-none items-center justify-center rounded-[4px] bg-white outline-none border border-solid border-details-outline data-[state=checked]:bg-primary-800 data-[state=checked]:border-none data-[state=indeterminate]:bg-primary-800', disabled && 'cursor-not-allowed', checkboxClass)}
        id={scopedId}
      >
        <PrimitiveCheckbox.Indicator>
          {checked === 'indeterminate'
            ? (<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="4" y="9" width="12" height="2" rx="1" fill="white"/>
            </svg>)
            : (<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M7.97771 14.4181C7.79254 14.6017 7.49384 14.601 7.30949 14.4166L3.7417 10.8488C3.33561 10.4428 3.34524 9.78144 3.76298 9.38735C4.16132 9.01156 4.78546 9.01788 5.17611 9.40165L7.5181 11.7024C7.58726 11.7704 7.69819 11.7701 7.76702 11.7018L13.7902 5.72746C14.1961 5.32485 14.8508 5.32515 15.2563 5.72813C15.6661 6.13536 15.6657 6.79849 15.2553 7.20518L7.97771 14.4181Z" fill="white"/>
            </svg>)
          }
        </PrimitiveCheckbox.Indicator>
      </PrimitiveCheckbox.Root>
      <label className={cn('text-text-lighter font-medium text-sm', labelClass)} htmlFor={scopedId}>
        {label}
      </label>
    </div>
  )
}
