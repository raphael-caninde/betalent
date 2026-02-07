import { Select as CmSelect, Icons } from '@clickmax/ui'
import { cn } from '../lib/classnames.js'

type SelectRootProps = React.ComponentProps<typeof CmSelect.Root>

interface SelectProps {
  items: SelectRootProps['items']
  selectedId: string
  onChange: (item: SelectRootProps['items'][number]) => void
  hasError?: boolean
  placeholder?: string
}

export function Select({ items, placeholder, selectedId, hasError, onChange }: SelectProps) {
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
            'flex items-center gap-4 rounded-full border border-[#B7C2D2] px-6 py-[13px] text-sm',
            { 'py-[15px]': isEmpty },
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
                      'stroke-gray-500',
                      !isOpen ? 'rotate-0 transition-transform' : 'rotate-180 transition-transform',
                    )}
                  />
                }
              </>
            )
          }}
        </CmSelect.Button>
        <CmSelect.List className="mt-2 max-h-[250px] rounded-3xl border bg-white p-0">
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
                  <p className="font-semibold text-heading text-sm">{item.value}</p>
                </div>
                {selectedItem?.id === item.id && (
                  <Icons.CheckCircle width={16} height={16} className="fill-primary-500" />
                )}
              </li>
            ))
          }
        </CmSelect.List>
      </div>
    </CmSelect.Root>
  )
}
