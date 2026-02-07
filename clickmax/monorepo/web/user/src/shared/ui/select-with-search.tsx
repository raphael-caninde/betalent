import { Dropdown, Input } from '@clickmax/ui'
import { CaretDown, CheckSquare, Square, X } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'

interface SelectWithSearchItem {
  id: string
  name: string
  description?: string
}

interface SelectWithSearchFilterOption {
  name: string
  value: string
}

interface SelectWithSearchProps {
  items: SelectWithSearchItem[]
  selectedItems: SelectWithSearchItem[]
  onSelectionChange: (items: SelectWithSearchItem[]) => void
  filterOptions?: SelectWithSearchFilterOption[]
  selectedFilterOption?: SelectWithSearchFilterOption
  onFilterChange?: (option: SelectWithSearchFilterOption) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  noItemsLabel?: string
}

export default function SelectWithSearch({
  items,
  selectedItems,
  onSelectionChange,
  filterOptions,
  selectedFilterOption,
  onFilterChange,
  placeholder,
  disabled = false,
  noItemsLabel,
}: SelectWithSearchProps) {
  const { t: translations } = useTranslation()
  const t = translations('SelectWithSearch', {
    returnObjects: true,
  })

  const [searchTerm, setSearchTerm] = useState('')
  const [filteredItems, setFilteredItems] = useState<SelectWithSearchItem[]>(items)

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value
    setSearchTerm(term)
  }

  const handleSelectItem = (item: SelectWithSearchItem) => {
    const isSelected = selectedItems.some((selected) => selected.id === item.id)

    onSelectionChange(
      isSelected
        ? selectedItems.filter((selected) => selected.id !== item.id)
        : [...selectedItems, item],
    )

    setSearchTerm('')
  }

  const handleRemoveItem = (itemId: string) => {
    onSelectionChange(selectedItems.filter((item) => item.id !== itemId))
  }

  const handleSelectAll = () => {
    onSelectionChange(items)
  }

  const handleClearAll = () => {
    onSelectionChange([])
  }

  useEffect(() => {
    setFilteredItems(() =>
      searchTerm
        ? items.filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
        : items,
    )
  }, [searchTerm, items])

  const maxVisibleItems = 2

  return (
    <Dropdown.Root>
      <div className="relative min-w-full">
        <Dropdown.Trigger>
          <div
            className={cn(
              'flex min-h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-[#0000001F] bg-[#FFFFFFB8] px-2 py-[6px]',
              disabled && 'cursor-not-allowed bg-gray-100',
              selectedItems.length > 0 && 'flex-wrap',
            )}
          >
            <span className="font-inter font-normal text-[#989EA4] text-xs leading-[150%] tracking-normal">
              {selectedItems.length === 0 ? placeholder : ''}
            </span>
            <CaretDown size={12} weight="bold" color="#313335" />
          </div>
        </Dropdown.Trigger>

        <div className="absolute top-[6px] left-2 z-50 flex gap-2">
          {selectedItems.slice(0, maxVisibleItems).map((item) => (
            <div
              key={item.id}
              className="flex h-full max-h-5 items-center gap-2 rounded-full bg-[#1F2123] px-2 py-1"
            >
              <span className="font-inter font-medium text-[#F4F5F5] text-[10px] leading-[120%] tracking-normal">
                {item.name}
              </span>
              <X
                onClick={(e) => {
                  e.stopPropagation()
                  handleRemoveItem(item.id)
                }}
                size={10}
                color="#697077"
                className="cursor-pointer"
              />
            </div>
          ))}

          {selectedItems.length > maxVisibleItems && (
            <div className="flex h-full max-h-5 items-center gap-2 rounded-full bg-[#F4F5F5] px-2 py-1">
              <span className="font-inter font-medium text-[#989EA4] text-[10px] leading-[120%] tracking-normal">
                +{selectedItems.length - maxVisibleItems}
              </span>
            </div>
          )}
        </div>
      </div>

      <Dropdown.Portal>
        <Dropdown.Content
          arrowPadding={500}
          sideOffset={10}
          className="z-50 max-h-[356px] min-w-[356px] max-w-[356px] gap-0 rounded-[18px] border border-[#F0F0F3] bg-[#FCFCFD] p-2 shadow-box-shadow"
        >
          <div className="flex w-full flex-col items-center gap-1">
            <div className="flex w-full items-center px-3 py-2">
              <Input.Field
                value={searchTerm}
                onChange={handleSearchChange}
                className="max-h-8 w-full rounded-lg bg-[#FCFCFD]"
                autoFocus
                version="simple"
              />
            </div>

            {filterOptions && onFilterChange && (
              <div className="flex w-full items-center gap-1 rounded-full border border-[#FFFFFFB8] bg-white p-1 shadow-box-shadow">
                {filterOptions?.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onFilterChange(option)}
                    className={cn(
                      'flex w-full items-center justify-center rounded-full border p-[6px]',
                      selectedFilterOption?.value === option.value
                        ? 'border-[#FFFFFF29] bg-[#1F2123] shadow-inner'
                        : 'border-transparent bg-[#FAFAFA]',
                    )}
                  >
                    <span
                      className={cn(
                        'text-nowrap font-inter font-medium text-xs leading-[120%] tracking-normal',
                        selectedFilterOption?.value === option.value
                          ? 'text-[#DEE0E2]'
                          : 'text-[#565C61]',
                      )}
                    >
                      {option.name}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex w-full items-center justify-start">
              <button
                type="button"
                onClick={handleSelectAll}
                disabled={items.length === selectedItems.length}
                className={cn(
                  'p-2 font-inter font-medium text-[#03A0F0] text-[10px] leading-[120%]',
                  items.length === selectedItems.length && 'text-[#DEE0E2]',
                )}
              >
                {t.selectAll}
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                disabled={selectedItems.length === 0}
                className={cn(
                  'p-2 font-inter font-medium text-[#03A0F0] text-[10px] leading-[120%]',
                  selectedItems.length === 0 && 'text-[#DEE0E2]',
                )}
              >
                {t.clearAll}
              </button>
            </div>
          </div>

          <ul className="custom-scrollbar flex max-h-[90%] w-full flex-col overflow-y-auto border-[#F2F2F3] border-t">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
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

                    {item.description && (
                      <span className="max-w-[90%] overflow-hidden text-ellipsis font-inter font-medium text-[#DEE0E2] text-[10px] leading-[120%] tracking-normal">
                        {item.description}
                      </span>
                    )}
                  </div>
                </li>
              ))
            ) : (
              <span className="px-4 py-3 text-center font-inter text-gray-500 text-xs">
                {noItemsLabel}
              </span>
            )}
          </ul>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
