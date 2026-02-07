import * as SelectPrimitive from '@radix-ui/react-select'
import React from 'react'
import ErrorText from '@/components/atoms/error-text'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface TriggerProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> {
  error?: string
}

const Root = SelectPrimitive.Root
const Group = SelectPrimitive.Group
const Value = SelectPrimitive.Value

const Trigger = React.forwardRef<HTMLButtonElement, TriggerProps>(
  ({ className, children, error, ...props }, ref) => (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        'flex w-full max-w-fit items-center justify-center gap-2 rounded-3xl border-none px-4 py-1 font-medium text-[13px] text-black-base shadow-box-shadow outline-none disabled:cursor-not-allowed data-[placeholder]:text-heading',
        className,
        { 'border-red-800': !!error },
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <Icons.ChevronDown className="stroke-[#1F2123]" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  ),
)
Trigger.displayName = SelectPrimitive.Trigger.displayName

interface ContentProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content> {
  position?: 'popper' | 'item-aligned'
}

const Content = React.forwardRef<HTMLDivElement, ContentProps>(
  ({ className, children, position = 'popper', ...props }, ref) => (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        className={cn(
          'fade-in-80 relative z-50 min-w-[96px] animate-in overflow-hidden rounded-lg border border-gray-300 bg-popover',
          position === 'popper' && 'translate-y-1',
          className,
        )}
        position={position}
        {...props}
      >
        <SelectPrimitive.Viewport
          className={cn(
            'p-1',
            position === 'popper' &&
              'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]',
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  ),
)
Content.displayName = SelectPrimitive.Content.displayName

const Label = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('py-1.5 pr-2 pl-8 font-semibold text-sm', className)}
    {...props}
  />
))
Label.displayName = SelectPrimitive.Label.displayName

interface ItemProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item> {
  selectedValue: string | undefined
}

const Item = React.forwardRef<HTMLDivElement, ItemProps>(
  ({ className, children, selectedValue, value, ...props }, ref) => (
    <SelectPrimitive.Item
      ref={ref}
      value={value}
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm p-4 text-sm outline-none transition-colors duration-300 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
      {...props}
    >
      <div
        className={
          selectedValue === value
            ? 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#1F2123]'
            : 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#D7D9DC]'
        }
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full">
          <i
            className={cn(
              'block h-[10px] w-[10px] rounded-full',
              selectedValue === value && 'bg-[#1F2123]',
            )}
          />
        </span>
      </div>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  ),
)
Item.displayName = SelectPrimitive.Item.displayName

const Separator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-gray-300', className)}
    {...props}
  />
))
Separator.displayName = SelectPrimitive.Separator.displayName

interface SelectProps {
  id: string
  placeholder?: string
  items: { name: string; value: string }[]
  onChange: (value: string) => void
  value: string
  disabled?: boolean
  error?: string
  isMulti?: boolean
}

export default function Select({
  id,
  placeholder,
  items = [],
  onChange,
  value: selectedValue,
  disabled,
  error,
  isMulti,
}: SelectProps) {
  return (
    <Root onValueChange={onChange} value={selectedValue} disabled={disabled}>
      <Trigger error={error} data-cy={id}>
        {isMulti ? placeholder : <Value placeholder={placeholder} />}
      </Trigger>
      <Content className="-left-4 bottom-1 z-[200] bg-white">
        <Group>
          {items.map(({ name, value }, index) => (
            <React.Fragment key={value}>
              {index !== 0 && <Separator />}
              <Item value={value} selectedValue={selectedValue}>
                {name}
              </Item>
            </React.Fragment>
          ))}
        </Group>
      </Content>
      {error && <ErrorText>{error}</ErrorText>}
    </Root>
  )
}
