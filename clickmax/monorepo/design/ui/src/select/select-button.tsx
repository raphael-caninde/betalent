import type { UseSelectState } from 'downshift'
import type { JSX, ReactNode } from 'react'
import { useContext } from 'react'
import { cn } from '../cn'
import { Icons } from '../icons'
import { SelectContext } from './select-root'

interface Item {
  id: string | number
  value: string
}

interface ButtonElementProps extends UseSelectState<Item> {
  items: Item[]
  highlightedIndex: number
  placeholder?: string
}

export interface SelectButtonProps {
  placeholder?: string
  className?: string
  icon?: ReactNode
  children?: (props: ButtonElementProps) => JSX.Element
  hasError?: boolean
  disabled?: boolean
}

export function SelectButton({
  className,
  placeholder = 'Selecione',
  icon,
  hasError,
  children,
  disabled,
  ...props
}: SelectButtonProps): JSX.Element {
  const context = useContext(SelectContext)

  if (!context) {
    throw new Error('The component must be used wrapped by the Root component')
  }

  const { selectedItem, getToggleButtonProps, isOpen, items, highlightedIndex, inputValue } =
    context

  return (
    <button
      data-cm-component="select-button"
      data-error={hasError}
      data-disabled={disabled}
      disabled={disabled}
      type="button"
      {...getToggleButtonProps()}
      className={cn(
        'cm-select-button',
        { 'border transition-colors hover:border-primary-300': !isOpen },
        { 'rounded-b-none border-b-0': isOpen },
        className,
      )}
      {...props}
    >
      {children ? (
        children({
          selectedItem,
          items,
          highlightedIndex,
          isOpen,
          inputValue,
          placeholder,
        })
      ) : (
        <>
          <div className="flex w-full items-center gap-2 truncate">
            {icon && <div>{icon}</div>}
            <p className="cm-select-text-button">{selectedItem?.value || placeholder}</p>
          </div>
          {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
        </>
      )}
    </button>
  )
}
