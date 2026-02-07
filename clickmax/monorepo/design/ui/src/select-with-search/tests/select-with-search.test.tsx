import { useState } from 'react'
import { applyTailwind, fireEvent, render } from '../../../test/functions'
import { Icons } from '../../icons'
import { SelectWithSearchAssembled } from '../select-with-search-assembled'
import { SelectWithSearchButton } from '../select-with-search-button'
import { SelectWithSearchList } from '../select-with-search-list'
import { SelectWithSearchRoot } from '../select-with-search-root'

beforeAll(() => {
  applyTailwind()
})

const items = [
  { id: '1', value: 'Opção 1' },
  { id: '2', value: 'Opção 2' },
  { id: '3', value: 'Opção 3' },
]

describe('<SelectWithSearchAssembled />', () => {
  it('should render assembled multi-select component', () => {
    const { getByTestId } = render(
      <SelectWithSearchAssembled
        placeholder="Selecione"
        noItemsLabel="Nenhum item encontrado"
        items={items}
        icon={<Icons.FilterSelect />}
        selectedItems={[]}
        onChange={() => undefined}
      />,
    )

    const sut = getByTestId('select-button')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Filter Select Icon')
    expect(sut).toHaveTextContent('Arrow Down')
    expect(sut).toHaveClass(
      'cm-select-button hover:border-primary-300 border transition-colors bg-white',
    )
  })

  it('should allow selecting multiple items', () => {
    function TestComponent() {
      const [selectedItems, setSelectedItems] = useState<typeof items>([])

      return (
        <SelectWithSearchAssembled
          placeholder="Selecione"
          noItemsLabel="Nenhum item encontrado"
          items={items}
          icon={<Icons.FilterSelect />}
          selectedItems={selectedItems}
          onChange={(newSelected) => setSelectedItems(newSelected)}
        />
      )
    }

    const { getByTestId, getByText } = render(<TestComponent />)

    const button = getByTestId('select-button')
    fireEvent.click(button)

    const item1 = getByText('Opção 1')
    const item2 = getByText('Opção 2')

    fireEvent.click(item1)
    fireEvent.click(item2)

    const updatedButton = getByTestId('select-button')
    expect(updatedButton).toHaveTextContent('Opção 1')
    expect(updatedButton).toHaveTextContent('Opção 2')

    const selectedItem1 = getByTestId('select-item-0')
    const selectedItem2 = getByTestId('select-item-1')
    const unselectedItem3 = getByTestId('select-item-2')

    expect(selectedItem1).toHaveAttribute('data-state', 'selected')
    expect(selectedItem2).toHaveAttribute('data-state', 'selected')
    expect(unselectedItem3).toHaveAttribute('data-state', 'unselected')
  })

  it('should render a custom multi-select item list', () => {
    const { getByTestId, getByText } = render(
      <SelectWithSearchRoot items={items} selectedItems={[]} onChange={() => undefined}>
        <SelectWithSearchButton placeholder="Selecione" icon={<Icons.FilterSelect />} />
        <SelectWithSearchList className="bg-white" noItemsLabel="Nenhum item encontrado">
          {({ getItemProps, selectedItems }) =>
            items.map((item, index) => (
              <li
                key={item.id}
                data-testid={`select-item-${index}`}
                className="cm-select-item truncate py-2 pr-4 pl-11"
                data-state={
                  selectedItems!.find((s) => s.id === item.id) ? 'selected' : 'unselected'
                }
                {...getItemProps!({ item, index })}
              >
                {item.id} - {item.value}
              </li>
            ))
          }
        </SelectWithSearchList>
      </SelectWithSearchRoot>,
    )

    const button = getByTestId('select-button')
    fireEvent.click(button)

    expect(getByText('1 - Opção 1')).toBeInTheDocument()
    expect(getByText('2 - Opção 2')).toBeInTheDocument()
    expect(getByText('3 - Opção 3')).toBeInTheDocument()

    expect(getByTestId('select-list')).toHaveClass('cm-select-list bg-white')
  })
})
