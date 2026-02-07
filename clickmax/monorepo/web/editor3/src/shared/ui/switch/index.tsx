import * as PrimitiveSwitch from '@radix-ui/react-switch'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/shared/lib/classnames'

export function Switch({ ...props }: ComponentPropsWithoutRef<(typeof PrimitiveSwitch)['Root']>) {
  return (
    <PrimitiveSwitch.Root
      {...props}
      className={cn(
        'relative h-[24px] w-[40px] cursor-default rounded-[100px] bg-gray-200 data-[state=checked]:bg-primary-500',
        props.className,
      )}
    >
      <PrimitiveSwitch.Thumb className="block h-[20px] w-[20px] translate-x-[3px] rounded-full bg-gray-300 transition-transform duration-300 will-change-transform data-[state=checked]:translate-x-[18px] data-[state=checked]:bg-white" />
    </PrimitiveSwitch.Root>
  )
}
