import type { Meta, StoryObj } from '@storybook/react'
import { Icons } from '../../icons'
import { Select } from '..'

const meta: Meta = {
  title: 'Components/Select',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

export const Assembled: StoryObj<(typeof Select)['Assembled']> = {
  args: {
    placeholder: 'Selecione',
    items: [
      { id: '1', value: 'Últimos 30 dias' },
      { id: '2', value: 'Últimos 15 dias' },
      { id: '3', value: 'Últimos 7 dias' },
    ],
    icon: <Icons.FilterSelect />,
    hasError: false,
    initialSelectedItem: { id: '1', value: 'Últimos 30 dias' },
  },
  render: (args) => (
    <div className="h-[300px] w-[300px] bg-gray-50 p-6">
      <Select.Assembled {...args} />
    </div>
  ),
}

export const Compound: StoryObj<(typeof Select)['Assembled']> = {
  args: {
    placeholder: 'Selecione um Item',
    items: [
      { id: '1', value: 'Últimos 30 dias' },
      { id: '2', value: 'Últimos 15 dias' },
      { id: '3', value: 'Últimos 7 dias' },
    ],
    hasError: false,
    icon: <Icons.FilterSelect />,
    initialSelectedItem: { id: '1', value: 'Últimos 30 dias' },
  },
  render: (args) => (
    <div className="h-[300px] w-[300px] bg-gray-50 p-6">
      <Select.Root onSelectedItemChange={args.onSelectedItemChange} items={args.items}>
        <div className="relative">
          <Select.Button
            className="bg-white"
            placeholder={args.placeholder}
            hasError={args.hasError}
          >
            {({ selectedItem, isOpen, placeholder }) => (
              <>
                <div className="flex w-full items-center gap-2 truncate">
                  <p className="cm-select-text-button">
                    {selectedItem ? `id: ${selectedItem.id}` : placeholder}
                  </p>
                </div>
                {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
              </>
            )}
          </Select.Button>
          <Select.List hasError={args.hasError} className="bg-white">
            {({ highlightedIndex, getItemProps }) =>
              args.items.map((item, index) => {
                return (
                  <li
                    className="cm-select-item truncate py-2 pr-4 pl-11"
                    value={item.value}
                    key={item.id}
                    data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                    {...getItemProps({
                      item: { id: item.id, value: item.value },
                      index,
                    })}
                  >
                    {item.id} - {item.value}
                  </li>
                )
              })
            }
          </Select.List>
        </div>
      </Select.Root>
    </div>
  ),
}

export default meta
