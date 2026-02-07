import * as SwitchPrimitive from '@radix-ui/react-switch'
import { cn } from '../lib/classnames'

interface SwitchProps {
  id?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  className?: string
  title?: string
}

export function Switch({ className, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'relative h-[25px] w-[42px] cursor-pointer rounded-full bg-gray-700 transition-colors duration-100 data-[state=checked]:bg-primary-800',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block h-[21px] w-[21px] translate-x-0.5 rounded-full bg-white transition-transform duration-100 will-change-transform data-[state=checked]:translate-x-[19px]" />
    </SwitchPrimitive.Root>
  )
}
