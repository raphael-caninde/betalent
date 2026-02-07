import { applyTailwind, fireEvent, render } from '../../../test/functions'
import { Icons } from '../../icons'
import { Select } from '..'

beforeAll(() => {
  applyTailwind()
})

const items = [
  { id: '1', value: 'Últimos 30 dias' },
  { id: '2', value: 'Últimos 15 dias' },
  { id: '3', value: 'Últimos 7 dias' },
]

describe('<Select />', () => {
  it('should render assembled close select component', () => {
    const { getByTestId } = render(
      <Select.Assembled
        placeholder="Selecione"
        items={items}
        icon={<Icons.FilterSelect />}
        onSelectedItemChange={() => {
          undefined
        }}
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

  it('should select an item from the list when clicked', () => {
    const { getByTestId, getByText } = render(
      <Select.Assembled
        placeholder="Selecione"
        items={items}
        icon={<Icons.FilterSelect />}
        onSelectedItemChange={() => {
          undefined
        }}
      />,
    )

    const sut = getByTestId('select-button')
    fireEvent.click(sut)

    expect(getByText('Últimos 30 dias')).toBeInTheDocument()
    expect(getByText('Últimos 15 dias')).toBeInTheDocument()
    expect(getByText('Últimos 7 dias')).toBeInTheDocument()

    expect(sut).toHaveClass('cm-select-button rounded-b-none border-b-0 bg-white')
    expect(getByTestId('select-list')).toHaveClass('cm-select-list bg-white')

    fireEvent.click(getByText('Últimos 30 dias'))

    expect(sut).toHaveTextContent('Últimos 30 dias')

    fireEvent.click(sut)

    expect(getByTestId('select-item-0')).toHaveAttribute('data-state', 'selected')
    expect(getByTestId('select-item-1')).toHaveAttribute('data-state', 'unselected')
  })

  it('should render assembled select component when receive custom width', () => {
    const { getByTestId } = render(
      <Select.Assembled
        placeholder="Selecione"
        items={items}
        icon={<Icons.FilterSelect />}
        onSelectedItemChange={() => {
          undefined
        }}
      />,
    )

    const sut = getByTestId('select-button')
    fireEvent.click(sut)

    expect(sut).toHaveClass('cm-select-button rounded-b-none border-b-0 bg-white')
    expect(getByTestId('select-list')).toHaveClass('cm-select-list bg-white')
  })

  it('should render select button component', () => {
    const { getByTestId } = render(
      <Select.Root items={items}>
        <Select.Button placeholder="Selecione um item" icon={<Icons.FilterSelect />} />
      </Select.Root>,
    )

    const sut = getByTestId('select-button')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Filter Select Icon')
    expect(sut).toHaveTextContent('Selecione um item')
    expect(sut).toHaveTextContent('Arrow Down')
    expect(sut).toHaveClass('cm-select-button hover:border-primary-300 border transition-colors')
  })

  it('should render select button component with default placeholder', () => {
    const { getByTestId } = render(
      <Select.Root items={items}>
        <Select.Button icon={<Icons.FilterSelect />} />
      </Select.Root>,
    )

    const sut = getByTestId('select-button')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Filter Select Icon')
    expect(sut).toHaveTextContent('Selecione')
    expect(sut).toHaveTextContent('Arrow Down')
    expect(sut).toHaveClass('cm-select-button hover:border-primary-300 border transition-colors')
  })

  it('should render select custom button', () => {
    const { getByTestId } = render(
      <Select.Root items={items}>
        <Select.Button placeholder="Selecione um item">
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
      </Select.Root>,
    )

    const sut = getByTestId('select-button')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Selecione um item')
    expect(sut).toHaveTextContent('Arrow Down')
    expect(sut).toHaveClass('cm-select-button hover:border-primary-300 border transition-colors')
  })

  it('should render select list component when hidden', () => {
    const { getByTestId } = render(
      <Select.Root items={items}>
        <Select.List />
      </Select.Root>,
    )

    const sut = getByTestId('select-list')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-select-list hidden')
  })

  it('should render custom select item component', () => {
    const { getByTestId, getByText } = render(
      <Select.Root items={items}>
        <Select.Button placeholder="Selecione um item" icon={<Icons.FilterSelect />} />
        <Select.List className="bg-white">
          {({ highlightedIndex, getItemProps }) =>
            items.map((item, index) => {
              return (
                <li
                  className="cm-select-item truncate py-2 pr-4 pl-11"
                  value={item.value}
                  data-cm-component={`select-item-${index}`}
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
      </Select.Root>,
    )

    const sut = getByTestId('select-button')
    fireEvent.click(sut)

    expect(getByText('1 - Últimos 30 dias')).toBeInTheDocument()
    expect(getByText('2 - Últimos 15 dias')).toBeInTheDocument()
    expect(getByText('3 - Últimos 7 dias')).toBeInTheDocument()

    expect(getByTestId('select-list')).toHaveClass('cm-select-list bg-white')

    fireEvent.click(getByText('1 - Últimos 30 dias'))

    fireEvent.click(sut)

    expect(getByTestId('select-item-0')).toHaveAttribute('data-state', 'selected')
    expect(getByTestId('select-item-1')).toHaveAttribute('data-state', 'unselected')
  })

  it('should render select item component', () => {
    const { getByTestId } = render(
      <Select.Root items={items}>
        <Select.Item index={1} id="1" value="item 1" />
      </Select.Root>,
    )

    const sut = getByTestId('select-item-1')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('item 1')
  })

  it('should not render select button component due to error handling', () => {
    expect(() =>
      render(
        <div>
          <Select.Button placeholder="Selecione" icon={<Icons.FilterSelect />} />
        </div>,
      ),
    ).toThrow('The component must be used wrapped by the Root component')
  })

  it('should not render select list component due to error handling', () => {
    expect(() =>
      render(
        <div>
          <Select.List />
        </div>,
      ),
    ).toThrow('The component must be used wrapped by the Root component')
  })

  it('should not render select item component due to error handling', () => {
    expect(() =>
      render(
        <div>
          <Select.Item index={1} id="1" value="item 1" />
        </div>,
      ),
    ).toThrow('The component must be used wrapped by the Root component')
  })
})
