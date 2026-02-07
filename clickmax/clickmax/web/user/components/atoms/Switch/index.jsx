'use client'

import React from 'react'
import { cn } from '@/utils/classnames'
import { Switch as SwitchPrimitive } from '@headlessui/react'

// eslint-disable-next-line react/display-name
const Switch = React.forwardRef(({ enabled, onChange, variant, disabled, ...props }, ref) => {
  const bgColor = variant === 'success' ? 'bg-success-ultra' : 'bg-primary-ultra'

  return (
    <SwitchPrimitive
    ref={ref}
    disabled={disabled}
    checked={enabled}
    onChange={onChange}
    className={cn(
      enabled ? bgColor : 'bg-zinc-400',
      'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out',
      { 'opacity-50 cursor-not-allowed': props.disabled }
    )}
    {...props}
  >
      <span
        aria-hidden="true"
        className={cn(
          enabled ? 'translate-x-5' : 'translate-x-0',
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out'
        )}
      />
    </SwitchPrimitive>
  )
})

export default Switch
