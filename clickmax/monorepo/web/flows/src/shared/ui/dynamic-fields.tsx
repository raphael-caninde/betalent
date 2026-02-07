import type { ComponentPropsWithoutRef, MouseEvent } from 'react'
import { forwardRef } from 'react'
import i18n from '@/shared/lib/i18n'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { cn } from '../lib/classnames'
import { TextInput } from './icons'
import { PopoverContent, PopoverHeader, PopoverHeaderTitle } from './popover'
import type { DynamicFieldOption } from './types'

const tOptions = i18n.t('shared.dynamicField.options')
const options: DynamicFieldOption[] = [
  { value: '{name}', label: tOptions.fullName },
  { value: '{email}', label: tOptions.email },
]

const DynamicFieldPopoverContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof PopoverContent>
>(({ className, children, ...props }, ref) => {
  const { t } = useLocalTranslation('shared.dynamicField')
  return (
    <PopoverContent className={cn('p-0', className)} ref={ref} {...props}>
      <PopoverHeader>
        <PopoverHeaderTitle>{t('title2')}</PopoverHeaderTitle>
      </PopoverHeader>

      {children}
    </PopoverContent>
  )
})

DynamicFieldPopoverContent.displayName = 'DynamicFieldPopoverContent'

interface DynamicFieldOptionListProps {
  onSelectOption?: (field: DynamicFieldOption, event: MouseEvent<HTMLButtonElement>) => void
  className?: string
}

const DynamicFieldOptionList = forwardRef<HTMLUListElement, DynamicFieldOptionListProps>(
  ({ onSelectOption, className }, ref) => (
    <ul ref={ref} className={cn('divide-y px-5', className)}>
      {options.map((option) => (
        <li key={option.value} className="py-1">
          <button
            type="button"
            onClick={(e) => onSelectOption?.(option, e)}
            className="flex w-full items-center gap-4 rounded-lg px-3 py-3 transition hover:cursor-pointer hover:bg-gray-base"
          >
            <TextInput className="stroke-gray-400" width={20} height={20} />

            <span className="font-manrope font-medium text-black-base text-xs leading-[14.4px]">
              {option.label}
            </span>
          </button>
        </li>
      ))}
    </ul>
  ),
)

DynamicFieldOptionList.displayName = 'DynamicFieldOptionList'

export { DynamicFieldOptionList, DynamicFieldPopoverContent }
