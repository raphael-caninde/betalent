'use client'

import { cn } from '@/utils/classnames'
import React from 'react'

export default function TabSwitch ({
  tabs,
  selectedValue,
}) {
  const selectedIndex = tabs.findIndex(({ value }) => value === selectedValue)

  return (
    <div className='relative flex overflow-hidden rounded-3xl'>
      <div
        className='absolute h-full w-1/2 rounded-3xl bg-primary-600 transition-transform duration-300'
        style={{
          transform: `translate(${
            selectedIndex === 0 ? 0 : selectedIndex * 64
          }px)`,
        }}
      />
      {tabs.map(({ content, value, onSelect }) => {
        const selected = value === selectedValue

        const child = content(selected)
        const _content = React.cloneElement(child, {
          className: cn(
            child.props?.className,
            'pointer-events-none relative z-10'
          ),
        })

        return (
          <button
            key={value}
            className={cn(
              'bg-gray-300 px-5 py-2.5',
              selected ? 'pointer-events-none' : ''
            )}
            onClick={() => {
              onSelect(value)
            }}
          >
            {_content}
          </button>
        )
      })}
    </div>
  )
}
