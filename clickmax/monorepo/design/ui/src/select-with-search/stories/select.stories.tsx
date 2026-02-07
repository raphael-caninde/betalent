import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import {
  SelectWithSearchAssembled,
  type SelectWithSearchAssembled as SelectWithSearchAssembledTypes,
} from '../select-with-search-assembled'
import type { Item } from '../select-with-search-root'

const itemsMock: Item[] = [
  { id: '1', value: 'Maçã' },
  { id: '2', value: 'Banana' },
  { id: '3', value: 'Laranja' },
  { id: '4', value: 'Abacaxi' },
]

const meta: Meta<typeof SelectWithSearchAssembledTypes> = {
  title: 'Components/SelectWithSearchAssembled',
  component: SelectWithSearchAssembled,
  argTypes: {
    onCreate: { action: 'onCreate' },
    onChange: { action: 'onChange' },
  },
}

export default meta
type Story = StoryObj<typeof SelectWithSearchAssembled>

export const Default: Story = {
  render: (args) => {
    const [selectedItems, setSelectedItems] = useState<Item[]>([])

    return (
      <SelectWithSearchAssembled
        {...args}
        items={itemsMock}
        onChange={(items) => {
          setSelectedItems(items)
          args.onChange?.(items)
        }}
        onCreate={(value) => {
          const newItem = { id: Date.now().toString(), value }
          setSelectedItems((prev) => [...prev, newItem])
          args.onCreate?.(value)
        }}
        selectedItems={selectedItems}
        noItemsLabel="Nenhum item encontrado"
        createLabel="Criar"
      />
    )
  },
  args: {
    placeholder: 'Selecione frutas...',
  },
}
