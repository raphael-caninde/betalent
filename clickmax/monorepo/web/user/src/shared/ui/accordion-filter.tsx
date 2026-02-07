import { useState } from 'react'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface AccordionFilterProps {
  label: string
  children: JSX.Element
  value: string
  selectedFilters?: string
  removeFilters?: () => void
  appearance?: 'accordion' | 'block'
}

export const AccordionFilter: React.FC<AccordionFilterProps> = ({
  label,
  value,
  children,
  selectedFilters,
  removeFilters,
  appearance = 'accordion',
}) => {
  const [isOpen, setIsOpen] = useState(appearance === 'block')

  const toggleAccordion = () => {
    setIsOpen((prev) => !prev)
  }

  return (
    <div className="w-full border-[#D9D9D9] border-b pb-4">
      <button
        type="button"
        className={cn(
          'flex w-full cursor-pointer items-center justify-between p-1 text-left focus:outline-none',
          {
            'cursor-default': appearance === 'block',
          },
        )}
        onClick={appearance === 'accordion' ? toggleAccordion : undefined}
        aria-expanded={isOpen}
        aria-controls={`accordion-content-${value}`}
      >
        <span className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-neutral-900 text-sm leading-[120%]">
          {label}
        </span>

        <div className="flex w-fit items-center justify-center gap-3">
          {selectedFilters && (
            <div className="flex max-h-6 items-center justify-center gap-[6px] rounded-full border border-[#00000014] bg-white px-2 py-1">
              <span className="max-w-[180px] truncate font-inter font-medium text-[#00AEFF] text-[10px] leading-[120%] tracking-normal">
                {selectedFilters}
              </span>

              <div className="flex h-4 w-[1px] rounded-full border border-[#00000014]" />

              <Icons.CloseCircle
                width={10}
                height={10}
                stroke="#989EA4"
                className="cursor-pointer"
                onClick={(e: any) => {
                  e.stopPropagation()
                  if (removeFilters) {
                    removeFilters()
                  }
                }}
              />
            </div>
          )}

          {appearance === 'accordion' && (
            <Icons.ArrowDown
              width={8}
              height={8}
              className={cn('transform transition-transform duration-200', {
                'rotate-180': isOpen,
              })}
            />
          )}
        </div>
      </button>

      <div
        id={`accordion-content-${value}`}
        className={cn('overflow-hidden transition-all duration-200', {
          'max-h-0': !isOpen,
          'max-h-screen': isOpen,
        })}
      >
        <div className="p-1 pt-4">{children}</div>
      </div>
    </div>
  )
}
