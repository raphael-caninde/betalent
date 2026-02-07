import type { HTMLAttributes, LabelHTMLAttributes, ReactNode } from 'react'
import { forwardRef } from 'react'
import { tv } from 'tailwind-variants'
import type { DeviceMode } from '@/features/workflow/setup-email/model/email-editor-helpers'
import { cn } from '@/shared/lib/classnames'
import { Desktop, Mobile } from '@/shared/ui/icons'
import type { TabSwitchProps } from '@/shared/ui/tab-switch'
import { TabSwitch } from '@/shared/ui/tab-switch'

export const Sidebar = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'space-y-8 divide-y divide-gray-300 border-gray-100 border-t-2 px-4 py-8 [&:not(:first-child)]:*:pt-8',
        className,
      )}
      {...props}
    />
  ),
)

Sidebar.displayName = 'EmailEditorSidebar'

export const Section = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('space-y-5', className)} {...props} />
  ),
)

Section.displayName = 'EmailEditorSection'

export const ButtonGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-wrap gap-2', className)} {...props} />
  ),
)

ButtonGroup.displayName = 'EmailEditorButtonGroup'

interface EmailEditorDescriptionProps extends HTMLAttributes<HTMLParagraphElement> {
  action?: ReactNode
}

export const Description = forwardRef<HTMLDivElement, EmailEditorDescriptionProps>(
  ({ className, children, action, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex items-center justify-between gap-4 font-manrope font-semibold text-black-base text-sm',
        className,
      )}
      {...props}
    >
      <span>{children}</span>

      {action}
    </div>
  ),
)

Description.displayName = 'EmailEditorDescription'

export const Container = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('w-full bg-gray-100 px-6 py-5', className)} {...props} />
  ),
)

Container.displayName = 'EmailEditorContainer'

export const Toolbar = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex gap-8', className)} {...props} />
  ),
)

Toolbar.displayName = 'EmailEditorToolbar'

export const Actions = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex items-center text-black-base disabled:*:text-gray-400 [&:not(:last-child)]:*:pr-7',
        className,
      )}
      {...props}
    />
  ),
)

Actions.displayName = 'EmailEditorActions'

export const Field = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('space-y-5', className)} {...props} />
  ),
)

Field.displayName = 'EmailEditorField'

export const Label = forwardRef<HTMLLabelElement, LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      htmlFor={props.id}
      className={cn(
        'font-manrope font-semibold text-black-base text-sm leading-[16.8px]',
        className,
      )}
      {...props}
    />
  ),
)

Label.displayName = 'EmailEditorLabel'

interface EmailEditorDeviceSeletorProps {
  value: DeviceMode
  onChange(value: DeviceMode): void
}

const tabStyles = tv({
  base: 'transition-colors duration-300',
  variants: {
    selected: {
      true: 'stroke-white',
      false: 'stroke-gray-700',
    },
  },
})

export const DeviceSelector = ({ onChange, value }: EmailEditorDeviceSeletorProps) => {
  const tabs: TabSwitchProps<DeviceMode>['tabs'] = [
    {
      value: 'desktop',
      content(selected) {
        return <Desktop className={tabStyles({ selected })} />
      },
      onSelect(newValue) {
        onChange(newValue)
      },
    },
    {
      value: 'mobilePortrait',
      content(selected) {
        return <Mobile className={tabStyles({ selected })} />
      },
      onSelect(newValue) {
        onChange(newValue)
      },
    },
  ]

  return <TabSwitch selectedValue={value} tabs={tabs} />
}
