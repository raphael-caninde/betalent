import { Icons, Select } from '@clickmax/ui'
import { useEffect, useRef, useState } from 'react'
import Tags from '@/components/atoms/tags'
import Typography from '@/components/atoms/typography'
import { cn } from '@/shared/lib/classnames'

interface SelectTagsProps {
  placeholder: string
  label: string
  items: { id: string; value: string; name: string }[]
  selectedTags: { value: string; name: string }[]
  onChange: (tags: { value: string; name: string }[]) => void
}

const SelectTags = ({
  placeholder,
  label,
  items,
  selectedTags = [],
  onChange,
}: SelectTagsProps) => {
  const [newItems, setNewItems] = useState(items)
  const [currentTags, setCurrentTags] = useState(selectedTags)
  const firstRender = useRef(true)

  useEffect(() => {
    if (selectedTags?.length && firstRender.current) {
      const updatedItems = items.filter(
        (item) => !selectedTags.some((tag) => tag.value === item.value),
      )
      setCurrentTags(selectedTags)
      setNewItems(updatedItems)
      firstRender.current = false
    }
  }, [items, selectedTags])

  const handleTag = (value: string) => {
    const updatedTags = currentTags.filter((tag) => tag.value !== value)
    const updatedItems = items.filter(
      (item) => !updatedTags.some((tag) => tag.value === item.value),
    )

    setCurrentTags(updatedTags)
    setNewItems(updatedItems)
    onChange(updatedTags)
  }

  const handleSelect = (value: string) => {
    const updatedTags = [...currentTags, { name: value, value }]
    const updatedItems = items.filter(
      (item) => !updatedTags.some((tag) => tag.value === item.value),
    )

    setCurrentTags(updatedTags)
    setNewItems(updatedItems)
    onChange(updatedTags)
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <Typography.Body className="text-[#374151]">{label}</Typography.Body>
      <Select.Root
        items={newItems}
        onSelectedItemChange={({ selectedItem }) => {
          if (selectedItem?.value) {
            handleSelect(selectedItem.value)
          }
        }}
      >
        <div className="menu-scroll relative flex-1">
          <Select.Button
            placeholder={placeholder}
            className={cn(
              'flex items-center gap-4 rounded-xl border-none px-6 py-3.5 shadow-box-shadow',
            )}
          >
            {({ isOpen }) => (
              <>
                <p className="font-normal text-gray-500 text-sm">{placeholder}</p>
                {
                  <Icons.ArrowDown
                    width={16}
                    height={16}
                    className={cn(
                      'stroke-[#565C61]',
                      !isOpen ? 'rotate-0 transition-transform' : 'rotate-180 transition-transform',
                    )}
                  />
                }
              </>
            )}
          </Select.Button>
          <Select.List className="max-h-[250px] rounded-xl border-none bg-white p-0 shadow-box-shadow">
            {({ highlightedIndex, getItemProps, items: filteredItems }) =>
              filteredItems.map((item, index) => (
                <li
                  className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                  key={item.id}
                  data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                  {...getItemProps({
                    item: { id: item.id, value: item.value, name: item.value },
                    index,
                  })}
                >
                  <div className="w-full text-start">
                    <p className="font-semibold text-base text-heading">{item?.value}</p>
                  </div>
                </li>
              ))
            }
          </Select.List>
        </div>
      </Select.Root>
      <Tags tags={currentTags} handleTag={handleTag} />
    </div>
  )
}

export default SelectTags
