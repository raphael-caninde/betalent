'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Select, Icons } from '@clickmax/ui'

import { Tags, Typography } from '@/components/atoms'
import { cn } from '@/utils/classnames'

const SelectTags = ({ placeholder, id, label, items, selectedTags = [], onChange }) => {
  const [newItems, setNewItems] = useState(items)
  const [currentTags, setCurrentTags] = useState(selectedTags)
  const firstRender = useRef(true)

  useEffect(() => {
    if (selectedTags.length && firstRender.current) {
      const updatedItems = items.filter(
        item => !selectedTags.some(tag => tag.value === item.value)
      )
      setCurrentTags(selectedTags)
      setNewItems(updatedItems)
      firstRender.current = false
    }
  }, [selectedTags])

  const handleTag = (value) => {
    const updatedTags = currentTags.filter(tag => tag.value !== value)
    const updatedItems = items.filter(
      item => !updatedTags.some(tag => tag.value === item.value)
    )

    setCurrentTags(updatedTags)
    setNewItems(updatedItems)
    onChange(updatedTags)
  }

  const handleSelect = (value) => {
    const updatedTags = [...currentTags, { name: value, value }]
    const updatedItems = items.filter(
      item => !updatedTags.some(tag => tag.value === item.value)
    )

    setCurrentTags(updatedTags)
    setNewItems(updatedItems)
    onChange(updatedTags)
  }

  return (
    <div className="w-full flex flex-col gap-4">
      <Typography.Body className="text-[#374151]">
        {label}
      </Typography.Body>
      <Select.Root
        items={newItems}
        onSelectedItemChange={({ selectedItem }) => {
          handleSelect(selectedItem?.value)
        }}
      >

        <div className='relative menu-scroll flex-1'>
          <Select.Button
            placeholder={placeholder}
            className={cn(
              'border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4',
            )}
          >
            {({ isOpen }) => (
              <>
                <p className='text-sm font-normal'>
                  {placeholder}
                </p>
                {
                  <Icons.ArrowDown
                    width={16}
                    height={16}
                    className={cn(
                      'stroke-subtitle',
                      !isOpen
                        ? 'rotate-0 transition-transform'
                        : 'rotate-180 transition-transform',
                    )}
                  />
                }
              </>
            )}
          </Select.Button>
          <Select.List className='bg-white border rounded-lg max-h-[250px] p-0'>
            {({ highlightedIndex, getItemProps, items }) => (
              <>
                {items.map((item, index) => (
                  <li
                    className='cm-select-item h-[56px] truncate p-6 flex items-center gap-4'
                    key={item.id}
                    data-state={
                      highlightedIndex === index
                        ? 'selected'
                        : 'unselected'
                    }
                    {...getItemProps({
                      item: { id: item.id, value: item.value, name: item.name },
                      index,
                    })}
                  >
                    <div className='w-full text-start'>
                      <p className='text-heading text-base font-semibold'>
                        {item?.name}
                      </p>
                    </div>
                  </li>
                ))}
              </>
            )}
          </Select.List>
        </div>
      </Select.Root>
      <Tags tags={currentTags} handleTag={handleTag} />
    </div>
  )
}

export default SelectTags
