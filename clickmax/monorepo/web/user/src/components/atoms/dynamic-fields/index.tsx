import type { ComponentPropsWithoutRef, MouseEvent } from 'react'
import { forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import type { DynamicFieldOption } from '@/utils/types'
import Icons from '../icons'
import { PopoverContent, PopoverHeader, PopoverHeaderTitle } from '../popover'

// const { t: translations } = useTranslation()
// const t = translations('Components.DynamicField', { returnObjects: true })

// const options: DynamicFieldOption[] = [
//   { value: '{name}', label: t.Options.fullName },
//   { value: '{email}', label: t.Options.email },
// ]

const DynamicFieldPopoverContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof PopoverContent>
>(({ className, children, ...props }, ref) => {
  const { t: translations } = useTranslation()
  const t = translations('Components.DynamicField', { returnObjects: true })

  return (
    <PopoverContent className={cn('p-0', className)} ref={ref} {...props}>
      <PopoverHeader>
        <PopoverHeaderTitle>{t.title2}</PopoverHeaderTitle>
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
  ({ onSelectOption, className }, ref) => {
    const { t: translations } = useTranslation()
    const t = translations('Components.DynamicField', { returnObjects: true })

    const options: DynamicFieldOption[] = [
      { value: '{name}', label: t.Options.fullName },
      { value: '{email}', label: t.Options.email },
    ]

    return (
      <ul ref={ref} className={cn('divide-y px-5', className)}>
        {options.map((option) => (
          <li key={option.value} className="py-1">
            <button
              onClick={(e) => onSelectOption?.(option, e)}
              className="flex w-full items-center gap-4 rounded-lg px-3 py-3 transition hover:cursor-pointer hover:bg-gray-base"
              type="button"
            >
              <Icons.TextInput className="stroke-gray-400" width={20} height={20} />

              <span className="font-manrope font-medium text-black-base text-xs leading-[14.4px]">
                {option.label}
              </span>
            </button>
          </li>
        ))}
      </ul>
    )
  },
)

DynamicFieldOptionList.displayName = 'DynamicFieldOptionList'

export { DynamicFieldOptionList, DynamicFieldPopoverContent }
