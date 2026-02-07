import { Select as CmSelect, Icons } from '@clickmax/ui'
import type classNames from 'classnames'
import { cn } from '../lib/classnames.js'

type SelectRootProps = React.ComponentProps<typeof CmSelect.Root>

interface SelectProps {
  items: SelectRootProps['items']
  selectedId: string
  onChange: (item: SelectRootProps['items'][number]) => void
  hasError?: boolean
  placeholder?: string
  buttonClassName?: classNames.Argument
  classNamesList?: classNames.Argument
}

export function SelectV2({
  items,
  placeholder,
  selectedId,
  hasError,
  buttonClassName,
  classNamesList,
  onChange,
}: SelectProps) {
  const selectedItem = items.find((item) => item.id === selectedId)
  const isEmpty = !selectedItem && !placeholder

  return (
    <CmSelect.Root
      onSelectedItemChange={({ selectedItem: newSelectedItem }) =>
        newSelectedItem ? onChange(newSelectedItem) : undefined
      }
      items={items}
      selectedItem={selectedItem}
    >
      <div className="menu-scroll relative w-full">
        <CmSelect.Button
          placeholder={placeholder}
          hasError={hasError}
          className={cn(
            'flex items-center gap-4 rounded-lg border border-[#DEE0E2] bg-[#fefefe] px-4 py-[11px] font-inter font-normal text-[#1F2123] text-sm leading-[21px] aria-expanded:bg-[#ffffffb8]',
            { 'py-[15px]': isEmpty },
            buttonClassName,
          )}
        >
          {({ isOpen }) => {
            return (
              <>
                <p className="truncate font-medium text-sm">
                  {selectedItem ? selectedItem?.value : placeholder}
                </p>
                {
                  <Icons.ArrowDown
                    width={16}
                    height={16}
                    className={cn(
                      'stroke-neutral-base',
                      !isOpen ? 'rotate-0 transition-transform' : 'rotate-180 transition-transform',
                    )}
                  />
                }
              </>
            )
          }}
        </CmSelect.Button>
        <CmSelect.List
          className={cn(
            'mt-1 max-h-[250px] rounded-[18px] border border-[#F0F0F3] bg-[#FFF] p-0 shadow-dropdown',
            classNamesList,
          )}
        >
          {({ highlightedIndex, getItemProps }) =>
            items.map((item, index) => (
              <li
                className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                key={item.value}
                data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                {...getItemProps({
                  item: { id: item.id, value: item.value },
                  index,
                })}
              >
                <div className="w-full text-start">
                  <p className="font-inter font-normal text-[#697077] text-sm">{item.value}</p>
                </div>
                {selectedItem?.id === item.id && (
                  <Icons.CheckCircle width={16} height={16} className="fill-neutral-ultra-dark" />
                )}
              </li>
            ))
          }
        </CmSelect.List>
      </div>
    </CmSelect.Root>
  )
}
