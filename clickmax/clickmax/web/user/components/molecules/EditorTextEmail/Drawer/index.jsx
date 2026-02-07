'use client'

import { Icons, TabSwitch } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { forwardRef } from 'react'
import { tv } from 'tailwind-variants'

export const Sidebar = forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'space-y-8 divide-y divide-gray-300 border-t-2 border-gray-100 [&:not(:first-child)]:*:pt-8 pr-4',
      className
    )}
    {...props}
  />
))

Sidebar.displayName = 'EmailEditorSidebar'

export const Section = forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('py-5', className)} {...props} />
))

Section.displayName = 'EmailEditorSection'

export const ButtonGroup = forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex flex-wrap gap-2', className)} {...props} />
))

ButtonGroup.displayName = 'EmailEditorButtonGroup'

export const Description = forwardRef(({ className, children, action, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex items-center justify-between gap-4 font-manrope text-sm font-semibold text-black-base py-3',
      className
    )}
    {...props}
  >
    <span>{children}</span>

    {action}
  </div>
))

Description.displayName = 'EmailEditorDescription'

export const Container = forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn('w-full bg-gray-100 px-6 py-5', className)}
    {...props}
  />
))

Container.displayName = 'EmailEditorContainer'

export const Toolbar = forwardRef(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex gap-8', className)} {...props} />
))

Toolbar.displayName = 'EmailEditorToolbar'

export const Actions = forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      'flex items-center text-black-base disabled:*:text-gray-400 [&:not(:last-child)]:*:pr-7',
      className
    )}
    {...props}
  />
))

Actions.displayName = 'EmailEditorActions'

export const Field = forwardRef(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('space-y-5', className)} {...props} />
  )
)

Field.displayName = 'EmailEditorField'

export const Label = forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn(
      'font-manrope text-sm font-semibold leading-[16.8px] text-black-base',
      className
    )}
    {...props}
  />
))

Label.displayName = 'EmailEditorLabel'

const tabStyles = tv({
  base: 'transition-colors duration-300',
  variants: {
    selected: {
      true: 'stroke-white',
      false: 'stroke-gray-700',
    },
  },
})

export const DeviceSelector = ({
  onChange,
  value,
}) => {
  const tabs = [
    {
      value: 'desktop',
      content (selected) {
        return <Icons.Desktop className={tabStyles({ selected })} />
      },
      onSelect (newValue) {
        onChange(newValue)
      },
    },
    {
      value: 'mobilePortrait',
      content (selected) {
        return <Icons.Mobile className={tabStyles({ selected })} />
      },
      onSelect (newValue) {
        onChange(newValue)
      },
    },
  ]

  return <TabSwitch selectedValue={value} tabs={tabs} />
}
