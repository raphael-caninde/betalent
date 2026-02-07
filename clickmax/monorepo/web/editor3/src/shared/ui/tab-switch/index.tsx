import React from 'react'
import { cn } from '../../lib/classnames'

export interface TabSwitchProps<Value extends string> {
  selectedValue: Value
  tabs: Array<{
    content: (selected: boolean) => React.JSX.Element
    value: Value
    onSelect: (value: Value) => void
  }>
  classNameButtonTabs?: string
}

export function TabSwitch<Value extends string>({
  tabs,
  selectedValue,
  classNameButtonTabs,
}: TabSwitchProps<Value>) {
  const selectedIndex = tabs.findIndex(({ value }) => value === selectedValue)

  return (
    <div className="relative flex overflow-hidden rounded-3xl">
      <div
        className="absolute h-full w-1/2 rounded-3xl bg-primary-600 transition-transform duration-300"
        style={{
          transform: `translate(${selectedIndex === 0 ? 0 : selectedIndex * 51.2}px)`,
        }}
      />
      {tabs.map(({ content, value, onSelect }) => {
        const selected = value === selectedValue

        const child = content(selected)
        const _content = React.cloneElement(child, {
          className: cn(child.props?.className, 'pointer-events-none relative z-10'),
        })

        return (
          <button
            key={value}
            className={cn(
              'bg-gray-300 px-8 py-2.5',
              selected ? 'pointer-events-none' : '',
              classNameButtonTabs,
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
