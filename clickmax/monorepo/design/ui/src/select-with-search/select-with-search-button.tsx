import type { UseComboboxState } from 'downshift'
import { type JSX, type ReactNode, useRef } from 'react'
import { cn } from '../cn'
import { Icons } from '../icons'
import { Input } from '../input'
import { useComboboxContext } from './select-with-search-root'

interface Item {
  id: string
  value: string
}

interface ButtonElementProps extends UseComboboxState<Item> {
  items: Item[]
  highlightedIndex: number
  placeholder?: string
}

export interface SelectWithSearchButtonProps {
  placeholder?: string
  className?: string
  icon?: ReactNode
  children?: (props: ButtonElementProps) => JSX.Element
  hasError?: boolean
  disabled?: boolean
}

export function SelectWithSearchButton({
  className,
  placeholder = 'Selecione',
  icon,
  hasError,
  children,
  disabled,
  ...props
}: SelectWithSearchButtonProps): JSX.Element {
  const context = useComboboxContext()
  const disclosureRef = useRef(null)

  if (!context) {
    throw new Error('The component must be used wrapped by the Root component')
  }

  const {
    selectedItems,
    removeSelectedItem,
    getToggleButtonProps,
    isOpen,
    getDropdownProps,
    getInputProps,
    setInputValue,
    openMenu,
    closeMenu,
  } = context

  return (
    <div
      data-cm-component="select-button"
      data-error={hasError}
      data-disabled={disabled}
      {...getToggleButtonProps()}
      className={cn(
        'cm-select-button flex items-center',
        { 'border transition-colors hover:border-slate-600': !isOpen },
        className,
      )}
      {...props}
    >
      <div className="box-border flex gap-1">
        <div className="flex flex-1 flex-shrink flex-row flex-wrap gap-1">
          {selectedItems.map((item) => (
            <span
              key={item.id}
              className="flex items-center text-nowrap rounded-md bg-[#F1F2F2] px-2 py-1 font-medium text-[#565C61] text-xs"
            >
              {item.value}
              <button
                type="button"
                onClick={() => {
                  removeSelectedItem(item)
                  openMenu()
                }}
                className="ml-1 text-[#565C61]"
              >
                ×
              </button>
            </span>
          ))}
          <Input.Field
            version="simple"
            {...getInputProps(
              getDropdownProps({
                className: 'focus:outline-none focus:shadow-outline focus:ring-0',
                onClick: isOpen ? () => {} : openMenu,
                onFocus: isOpen ? () => {} : openMenu,
                ref: disclosureRef,
              }),
            )}
            className="max-h-10 w-fit min-w-6 items-start justify-end border-none p-0 focus:shadow-outline focus:outline-none focus:ring-0"
            placeholder={selectedItems.length === 0 ? placeholder : undefined}
          />
        </div>
      </div>
      <button
        {...getToggleButtonProps()}
        type="button"
        className="flex items-center"
        onClick={() => {
          if (!isOpen) {
            openMenu()
          } else {
            setInputValue('')
            closeMenu()
          }
        }}
      >
        <Icons.ArrowDown
          width={16}
          height={16}
          className={cn(
            'stroke-[#989EA4]',
            isOpen
              ? 'rotate-180 transition-transform ease-in-out'
              : 'rotate-0 transition-transform',
          )}
        />
      </button>
    </div>
  )
}
