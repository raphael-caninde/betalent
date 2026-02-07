import * as Ariakit from '@ariakit/react'
import * as SelectPrimitive from '@radix-ui/react-select'
import * as React from 'react'
import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'

import { cn } from '../lib/classnames'
import { CheckCircle, ChevronDown, ChevronUp } from './icons'

const AriakitSelectRoot = Ariakit.SelectProvider
const Select = SelectPrimitive.Root

const SelectGroup = SelectPrimitive.Group

const SelectValue = SelectPrimitive.Value

const selectVariants = tv({
  base: 'flex w-full items-center justify-between whitespace-nowrap bg-white text-sm font-medium ring-offset-transparent transition-all duration-150 ease-linear placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-transparent disabled:cursor-default disabled:opacity-50 [&>span]:line-clamp-1 [&>span]:text-gray-500 [&[data-state=open]>svg]:rotate-180',
  variants: {
    variant: {
      outline: 'rounded-full border border-gray-400 hover:border-gray-500',
      dashed: 'rounded-full border border-dashed border-gray-400 hover:border-gray-500',
      underline: 'border-b border-primary-600 font-semibold [&>span]:text-primary-600',
    },
    size: {
      default: 'h-12 px-6 py-[10px]',
      sm: 'h-7 pb-1',
    },
  },
  defaultVariants: {
    variant: 'outline',
    size: 'default',
  },
})

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> &
    VariantProps<typeof selectVariants>
>(({ className, variant, size, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(selectVariants({ variant, size, className }))}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown className="size-5 text-gray-500" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
))
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const AriakitSelect = React.forwardRef<
  React.ElementRef<typeof Ariakit.Select>,
  React.ComponentPropsWithoutRef<typeof Ariakit.Select> &
    VariantProps<typeof selectVariants> & { placeholder?: string }
>(({ className, variant, size, children, placeholder, ...props }, ref) => (
  <Ariakit.Select
    ref={ref}
    className={cn(selectVariants({ variant, size, className }), '[&>span:first-child]:block')}
    {...props}
  >
    <span className="block max-w-[75%] overflow-hidden text-ellipsis whitespace-nowrap">
      {children || placeholder}
    </span>
    <ChevronDown className="size-5 text-gray-500" />
  </Ariakit.Select>
))
AriakitSelect.displayName = 'AriakitSelect'

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronUp />
  </SelectPrimitive.ScrollUpButton>
))
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn('flex cursor-default items-center justify-center py-1', className)}
    {...props}
  >
    <ChevronDown className="size-5 text-gray-500" />
  </SelectPrimitive.ScrollDownButton>
))
SelectScrollDownButton.displayName = SelectPrimitive.ScrollDownButton.displayName

const selectPopoverContent = tv({
  slots: {
    base: 'relative z-[9999] min-w-[8rem] overflow-hidden rounded-2xl border bg-white text-black-base shadow-md data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
    viewport: 'p-0',
  },
  variants: {
    provider: {
      radix: {
        base: 'max-h-96 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
      },
      ariakit: {
        base: 'max-h-96 overflow-auto outline-none data-[enter]:animate-in data-[leave]:animate-out data-[enter]:fade-in-0 data-[leave]:fade-out-0 data-[enter]:zoom-in-95 data-[leave]:zoom-out-95',
      },
    },
    popper: {
      true: {
        base: 'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
        viewport:
          'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]',
      },
    },
  },
})

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => {
  const { base, viewport } = selectPopoverContent({
    popper: position === 'popper',
    provider: 'radix',
  })

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        className={base({ className })}
        position={position}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport className={viewport()}>{children}</SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
})
SelectContent.displayName = SelectPrimitive.Content.displayName

const AriakitSelectPopover = React.forwardRef<
  React.ElementRef<typeof Ariakit.SelectPopover>,
  React.ComponentPropsWithoutRef<typeof Ariakit.SelectPopover>
>(({ className, children, ...props }, ref) => (
  <Ariakit.SelectPopover
    ref={ref}
    className={cn(selectPopoverContent({ provider: 'ariakit' }).base(), className)}
    {...props}
  >
    {children}
  </Ariakit.SelectPopover>
))
AriakitSelectPopover.displayName = 'AriakitSelectPopover'

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn(
      'flex border-gray-300 border-t bg-[#F9FAFB] px-5 py-4 font-bold font-manrope text-black-base text-sm',
      className,
    )}
    {...props}
  />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName

const selectItem = tv({
  slots: {
    root: 'relative flex w-full cursor-default select-none items-center rounded-sm px-5 py-4 text-sm font-medium outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
    checkContainer: 'absolute right-2 flex h-3.5 w-3.5 items-center justify-center rounded-full',
    checkIcon: 'size-5 text-white',
  },
  variants: {
    provider: {
      radix: {
        root: 'hover:bg-gray-100 focus:bg-gray-300 focus:font-bold focus:text-black-charcoal',
      },
      ariakit: {
        root: 'aria-[selected=true]:!bg-gray-300 aria-[selected=true]:!font-bold aria-[selected=true]:!text-black-charcoal data-[active-item]:bg-gray-100',
      },
    },
  },
})

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => {
  const { root, checkContainer, checkIcon } = selectItem({ provider: 'radix' })
  return (
    <SelectPrimitive.Item ref={ref} className={root({ className })} {...props}>
      <span className={checkContainer()}>
        <SelectPrimitive.ItemIndicator>
          <CheckCircle className={checkIcon()} />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
})
SelectItem.displayName = SelectPrimitive.Item.displayName

const AriakitSelectItem = React.forwardRef<
  React.ElementRef<typeof Ariakit.SelectItem>,
  React.ComponentPropsWithoutRef<typeof Ariakit.SelectItem>
>(({ className, children, ...props }, ref) => {
  const { root, checkContainer, checkIcon } = selectItem({
    provider: 'ariakit',
  })

  return (
    <Ariakit.SelectItem ref={ref} className={root({ className })} {...props}>
      <span className={checkContainer()}>
        <Ariakit.SelectItemCheck style={{ width: '1.25rem', height: '1.25rem' }}>
          <CheckCircle className={checkIcon()} />
        </Ariakit.SelectItemCheck>
      </span>
      <span>{children}</span>
    </Ariakit.SelectItem>
  )
})
AriakitSelectItem.displayName = 'AriakitSelectItem'

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-muted', className)}
    {...props}
  />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
  AriakitSelectRoot,
  AriakitSelect,
  AriakitSelectPopover,
  AriakitSelectItem,
}
