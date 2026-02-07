import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { TabItem, Tabs } from '..'

const meta: Meta = {
  title: 'Components/Tabs',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<typeof Tabs> = {
  render: () => {
    const [elementState, setElementState] = useState('item1')

    return (
      <div className="flex w-full bg-gray-50">
        <Tabs.TabsGroup>
          <TabItem active={elementState === 'item'}>
            <button
              onClick={() => {
                setElementState('item')
              }}
              type="button"
            >
              Item 1
            </button>
          </TabItem>
          <TabItem active={elementState === 'item1'}>
            <button
              type="button"
              onClick={() => {
                setElementState('item1')
              }}
            >
              Item 1
            </button>
          </TabItem>
          <TabItem active={elementState === 'item2'}>
            <button
              type="button"
              onClick={() => {
                setElementState('item2')
              }}
            >
              Item 2
            </button>
          </TabItem>
        </Tabs.TabsGroup>
      </div>
    )
  },
}

export default meta
