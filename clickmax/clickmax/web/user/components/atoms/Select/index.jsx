'use client'

import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { cn } from '@/utils/classnames'
import { ErrorText, Icons } from '..'

const Root = SelectPrimitive.Root
const Group = SelectPrimitive.Group
const Value = SelectPrimitive.Value

const Trigger = React.forwardRef(
  ({ className, children, error, hasError, variant = '', ...props }, ref) => (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        'data-[placeholder]:text-heading flex h-10 w-full items-center justify-between border bg-transparent  !py-6 text-base leading-4 disabled:cursor-not-allowed',
        !variant && 'rounded-[4px] px-4',
        variant === 'custom' && 'rounded-full px-6',
        className,
        hasError || !!error ? 'border-[#ff6964]' : 'border-details-outline'
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <Icons.ChevronDown className="stroke-heading" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
)
Trigger.displayName = SelectPrimitive.Trigger.displayName

const Content = React.forwardRef(
  ({ className, children, position = 'popper', ...props }, ref) => (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        className={cn(
          'relative z-50 min-w-[8rem] max-h-[220px] overflow-hidden rounded-md border bg-popover shadow-md animate-in fade-in-80 bg-white',
          position === 'popper' && 'translate-y-1',
          className
        )}
        position={position}
        {...props}
      >
        <SelectPrimitive.Viewport
          className={cn(
            'p-1',
            position === 'popper' &&
              'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
)
Content.displayName = SelectPrimitive.Content.displayName

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn(
      'py-1.5 pl-8 pr-2 text-sm font-semibold',
      className
    )}
    {...props}
  />
))
Label.displayName = SelectPrimitive.Label.displayName

const Item = React.forwardRef(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      'transition-colors duration-300 relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-zinc-100 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <Icons.Check className="stroke-heading w-4 h-4" />
      </SelectPrimitive.ItemIndicator>
    </span>

    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
Item.displayName = SelectPrimitive.Item.displayName

const Separator = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-muted', className)}
    {...props}
  />
))
Separator.displayName = SelectPrimitive.Separator.displayName

export default function Select ({ id, placeholder, items = [], onChange, value: selectedValue, defaultValue, disabled, error, hasError, isMulti, classNameList, variant = 'default', className }) {
  return (
    <Root onValueChange={onChange} value={selectedValue} disabled={disabled} defaultValue={defaultValue}>
      <Trigger error={error} data-cy={id} className={className} hasError={hasError} variant={variant}>
        {isMulti
          ? placeholder
          : <Value placeholder={placeholder}/>
        }
      </Trigger>

      <Content className={classNameList}>
        <Group>
          {items.map(({ name, value }) => (
            <Item key={value} value={value}>
              {name}
            </Item>
          ))}
        </Group>
      </Content>
      {error && <ErrorText>{error}</ErrorText >}
    </Root>
  )
}
