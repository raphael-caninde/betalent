'use client'

import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { cn } from '@/utils/classnames'
import { ErrorText, Icons } from '../../../atoms'

const Root = SelectPrimitive.Root

const Group = SelectPrimitive.Group

const Value = SelectPrimitive.Value

const Trigger = React.forwardRef(
  ({ className, children, error, ...props }, ref) => (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        'data-[placeholder]:text-heading disabled:cursor-not-allowed flex w-full border border-gray-400 gap-2 rounded-3xl justify-center items-center px-2 py-1 text-[13px] font-medium text-black-base',
        className,
        { 'border-red-800': !!error }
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
          'relative z-50 min-w-[96px] overflow-hidden rounded-lg border border-gray-300 bg-popover animate-in fade-in-80 ',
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
    className={cn('py-1.5 pl-8 pr-2 text-sm font-semibold', className)}
    {...props}
  />
))
Label.displayName = SelectPrimitive.Label.displayName

const Item = React.forwardRef(({ className, children, selectedValue, value, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    value={value}
    className={cn(
      'transition-colors duration-300 relative flex w-full p-4 gap-2 cursor-pointer select-none items-center rounded-sm text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className
    )}
    {...props}
  >
    <div
        className={
          selectedValue === value
            ? 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-primary-900'
            : 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#D7D9DC]'
        }
      >
        <span className="flex items-center justify-center w-5 h-5 rounded-full">
          <i
            className={cn(
              'block w-[10px] h-[10px] rounded-full',
              selectedValue === value && 'bg-primary-900'
            )}
          ></i>
        </span>
      </div>

    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
))
Item.displayName = SelectPrimitive.Item.displayName

const Separator = React.forwardRef(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-gray-300', className)}
    {...props}
  />
))
Separator.displayName = SelectPrimitive.Separator.displayName

export default function Select ({
  id,
  placeholder,
  items = [],
  onChange,
  value: selectedValue,
  disabled,
  error,
  isMulti,
}) {
  return (
    <Root onValueChange={onChange} value={selectedValue} disabled={disabled}>
      <Trigger error={error} data-cy={id}>
        {isMulti ? placeholder : <Value placeholder={placeholder} />}
      </Trigger>

      <Content className='bg-white -left-4 bottom-1 z-[999]'>
        <Group>
          {items.map(({ name, value }, index) => (
            <>
              {index !== 0 && <Separator />}
              <Item key={value} value={value} selectedValue={selectedValue}>
                1 - {name}
              </Item>
            </>
          ))}
        </Group>
      </Content>
      {error && <ErrorText>{error}</ErrorText>}
    </Root>
  )
}
