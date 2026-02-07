import { Dropdown } from '@clickmax/ui'
import { CaretDown, CheckSquare, Square } from '@phosphor-icons/react'
import { cn } from '../lib/classnames'

interface SimpleSelectItem {
  id: string
  name: string
}

interface SimpleSelectProps {
  items: SimpleSelectItem[]
  selectedItems: SimpleSelectItem[]
  onSelectionChange: (items: SimpleSelectItem[]) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  noItemsLabel?: string
}

export default function SimpleSelect({
  items,
  selectedItems,
  onSelectionChange,
  placeholder,
  disabled = false,
  noItemsLabel,
}: SimpleSelectProps) {
  const handleSelectItem = (item: SimpleSelectItem) => {
    const isSelected = selectedItems.some((selected) => selected.id === item.id)
    onSelectionChange(
      isSelected
        ? selectedItems.filter((selected) => selected.id !== item.id)
        : [...selectedItems, item],
    )
  }

  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <div
          className={cn(
            'flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-[#0000001F] bg-[#FFFFFFB8] px-2 py-[6px]',
            disabled && 'cursor-not-allowed bg-gray-100',
          )}
        >
          <span className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
            {selectedItems.length === 0 ? placeholder : selectedItems.map((i) => i.name).join(', ')}
          </span>
          <CaretDown size={12} weight="bold" color="#313335" />
        </div>
      </Dropdown.Trigger>

      <Dropdown.Portal container={document.body}>
        <Dropdown.Content
          sideOffset={10}
          className="z-50 h-full max-h-[356px] min-h-[276px] min-w-[356px] max-w-[356px] gap-0 rounded-[18px] border border-[#F0F0F3] bg-[#FCFCFD] p-2 shadow-box-shadow"
        >
          <ul className="custom-scrollbar flex max-h-[90%] w-full flex-col overflow-y-auto border-[#F2F2F3] border-t">
            {items.length > 0 ? (
              items.map((item) => (
                <li
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleSelectItem(item)
                    }
                  }}
                  className="flex min-h-11 w-full cursor-pointer items-center justify-start gap-4 rounded-xl px-3 py-2 hover:bg-[#00000005]"
                >
                  {selectedItems.some((selected) => selected.id === item.id) ? (
                    <CheckSquare
                      size={14}
                      weight="bold"
                      color="#313335"
                      className="min-h-[14px] min-w-[14px]"
                    />
                  ) : (
                    <Square
                      size={14}
                      weight="bold"
                      color="#313335"
                      className="min-h-[14px] min-w-[14px]"
                    />
                  )}

                  <div className="flex w-full flex-col items-start justify-center gap-1">
                    <span className="max-w-[90%] overflow-hidden text-ellipsis font-inter font-normal text-[#484D4B] text-sm leading-[100%] tracking-normal">
                      {item.name}
                    </span>
                  </div>
                </li>
              ))
            ) : (
              <span className="px-4 py-3 text-center font-inter text-gray-500 text-sm">
                {noItemsLabel}
              </span>
            )}
          </ul>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
