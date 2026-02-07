import type { SwitchProps } from '@headlessui/react'
import { Switch as SwitchPrimitive } from '@headlessui/react'
import * as IconPhosphor from '@phosphor-icons/react'
import React from 'react'
import { cn } from '@/shared/lib/classnames'

interface SwitchPropsExtended extends SwitchProps {
  enabled: boolean
  variant?: string
  hasIcon?: boolean
  size?: 'small' | 'medium' | 'large'
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchPropsExtended>(
  ({ enabled, onChange, variant, disabled, className, hasIcon, size = 'large', ...props }, ref) => {
    const bgColor = variant === 'success' ? 'bg-success-ultra' : 'bg-[#1F2123]'

    const sizeClasses = {
      small: {
        wrapper: 'h-4 w-8',
        circle: 'size-3',
        translate: 'translate-x-4',
      },
      medium: {
        wrapper: 'h-5 w-9',
        circle: 'size-4',
        translate: 'translate-x-4',
      },
      large: {
        wrapper: 'h-6 w-11',
        circle: 'size-5',
        translate: 'translate-x-5',
      },
    }

    const selectedSize = sizeClasses[size] || sizeClasses.large

    return (
      <SwitchPrimitive
        ref={ref}
        disabled={disabled}
        checked={enabled}
        onChange={onChange}
        className={cn(
          className,
          selectedSize.wrapper,
          enabled ? bgColor : 'bg-zinc-400',
          'relative inline-flex flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
          { 'cursor-not-allowed opacity-50': disabled },
        )}
        {...props}
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none flex transform items-center justify-center rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out',
            selectedSize.circle,
            enabled ? selectedSize.translate : 'translate-x-0',
          )}
        >
          {hasIcon && (
            <IconPhosphor.Check
              size={14}
              weight="bold"
              className={cn(
                'text-black-base transition-opacity duration-200',
                enabled ? 'opacity-100' : 'opacity-0',
              )}
            />
          )}
        </span>
      </SwitchPrimitive>
    )
  },
)

export default Switch
