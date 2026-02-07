import * as RadioGroup from '@radix-ui/react-radio-group'
import { cn } from '@/shared/lib/classnames'

export function Root({
  children,
  className,
  ...props
}: React.ComponentPropsWithoutRef<(typeof RadioGroup)['Root']>) {
  return (
    <RadioGroup.Root className={cn('flex w-full gap-2', className)} {...props}>
      {children}
    </RadioGroup.Root>
  )
}

export function Item({
  children,
  className,
  ...props
}: React.ComponentPropsWithoutRef<(typeof RadioGroup)['Item']>) {
  return (
    <RadioGroup.Item
      className={cn(
        'flex w-full max-w-max items-center justify-center gap-3 rounded-2xl border border-transparent px-6 py-2 data-[state="checked"]:border-primary-600 data-[state="checked"]:bg-gray-100',
        className,
      )}
      {...props}
    >
      {children}
    </RadioGroup.Item>
  )
}
