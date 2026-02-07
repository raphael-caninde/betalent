import type { useCombobox } from 'downshift'
import { useEffect, useRef } from 'react'
import { cn } from '../cn'
import { Icons } from '../icons'
import { SelectWithSearchItem } from './select-with-search-item'
import { useComboboxContext } from './select-with-search-root'

interface Item {
  id: string
  value: string
}

export interface ListItemProps {
  items: Item[]
  highlightedIndex?: number
  selectedItems?: Item[]
  getItemProps?: ReturnType<typeof useCombobox>['getItemProps']
}

export interface SelectWithSearchListProps {
  className?: string
  children?: (props: ListItemProps) => JSX.Element[]
  hasError?: boolean
  onCreate?: (value: string) => void
  onScrollBottom?: () => void
  createLabel?: string
  noItemsLabel: string
  disabledIds?: string[]
}

export function SelectWithSearchList({
  className,
  onCreate,
  onScrollBottom,
  disabledIds,
  createLabel,
  noItemsLabel,
}: SelectWithSearchListProps): JSX.Element {
  const context = useComboboxContext()
  const popoverRef = useRef<HTMLUListElement>(null)

  if (!context) {
    throw new Error('The component must be used wrapped by the Root component')
  }

  const {
    items,
    getItemProps,
    getMenuProps,
    selectedItems,
    highlightedIndex,
    isOpen,
    inputValue,
    openMenu,
    setInputValue,
  } = context

  const shouldShowCreateOption =
    onCreate &&
    inputValue.length > 0 &&
    !items.some((item) => item.value.toLowerCase() === inputValue.toLowerCase())

  const shouldShowDisabledItem = isOpen && items.length === 0 && !shouldShowCreateOption

  const sentinelRef = useRef<HTMLLIElement | null>(null)

  useEffect(() => {
    if (!sentinelRef.current || !isOpen || !onScrollBottom) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onScrollBottom()
        }
      },
      {
        root: popoverRef.current,
        rootMargin: '0px',
        threshold: 1.0,
      },
    )

    observer.observe(sentinelRef.current)

    return () => {
      if (sentinelRef.current) {
        observer.unobserve(sentinelRef.current)
      }
    }
  }, [onScrollBottom, isOpen])

  return (
    <ul
      {...getMenuProps({ ref: popoverRef })}
      className={cn(
        'absolute top-full right-0 left-0 z-[9999] mt-1 max-h-[250px] overflow-auto rounded-lg border border-[#0000001F] bg-[#FBFBFB] p-0 shadow-lg',
        { hidden: !isOpen },
        className,
      )}
    >
      {isOpen &&
        items.map((item, index) => {
          const isDisabledByProp = disabledIds?.includes(item.id.toString())
          const isAlreadySelected = selectedItems.some((selected) => selected.id === item.id)
          const isDisabled = isDisabledByProp || isAlreadySelected
          const isHighlighted = highlightedIndex === index

          return (
            <SelectWithSearchItem
              key={item.id.toString()}
              index={index}
              value={item.value}
              isHighlighted={isHighlighted}
              isDisabled={isDisabled}
              {...getItemProps({ item, index })}
            />
          )
        })}

      {isOpen && shouldShowCreateOption && (
        <li>
          <button
            type="button"
            onClick={() => {
              onCreate(inputValue)
              setInputValue('')
              openMenu()
            }}
            className="flex w-full items-center gap-2 border-slate-200 border-t px-4 py-3 text-start text-[#057BC7] text-sm hover:bg-slate-100"
          >
            <Icons.PlusCircle width={18} height={18} color="#057BC7" className="stroke-[#057BC7]" />
            <p className="font-semibold">
              {createLabel} "{inputValue}"
            </p>
          </button>
        </li>
      )}

      {isOpen && shouldShowDisabledItem && (
        <li className="pointer-events-none flex h-[45px] items-center gap-4 truncate px-4 py-3 opacity-50">
          <p className="font-inter font-normal text-[#697077] text-sm">{noItemsLabel}</p>
        </li>
      )}
      {isOpen && <li ref={sentinelRef} className="h-4 w-full" />}
    </ul>
  )
}
