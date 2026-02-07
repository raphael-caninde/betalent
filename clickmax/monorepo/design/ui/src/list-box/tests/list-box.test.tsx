import { applyTailwind, render } from '../../../test/functions'
import { ListBox } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<ListBox />', () => {
  it('should render assembled list-box component', async () => {
    const { getByTestId, findByText, queryByText } = render(
      <ListBox.Assembled
        title="Title"
        items={[<li key="key">item 1</li>]}
        emptyText="Empty text"
      />,
    )

    expect(getByTestId('list-box')).toBeInTheDocument()
    expect(await findByText('Title')).toBeInTheDocument()
    expect(await findByText('item 1')).toBeInTheDocument()
    expect(queryByText('Empty text')).not.toBeInTheDocument()
  })

  it('should render empty state', async () => {
    const { findByText } = render(
      <ListBox.Assembled title="Title" items={[]} emptyText="Empty text" />,
    )

    expect(await findByText('Empty text'))
  })

  it('should render assembled list component correctly with custom classname', () => {
    const { getByTestId } = render(
      <ListBox.List
        className="customClass"
        items={[<li key="key">item 1</li>]}
        emptyText="Empty text"
      />,
    )

    const sut = getByTestId('list-box-list')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('mt-10 flex flex-col gap-6', 'customClass')
    expect(sut).toHaveTextContent('item 1')
  })

  it('should render assembled list component with loading correctly', () => {
    const { getByTestId } = render(
      <ListBox.List loading={true} items={[<li key="key">item 1</li>]} emptyText="Empty text" />,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton')
  })

  it('should render assembled component with loading correctly', () => {
    const { getByTestId } = render(
      <ListBox.Assembled
        loading={true}
        title="Title"
        items={[<li key="key">item 1</li>]}
        emptyText="Empty text"
      />,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton')
  })

  it('should render list-box root component correctly', () => {
    const { getByTestId } = render(<ListBox.Root className="customClass">Container</ListBox.Root>)

    const sut = getByTestId('list-box')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-list-box customClass')
    expect(sut).toHaveTextContent('Container')
  })

  it('should render list-box root component with loading correctly', () => {
    const { getByTestId } = render(
      <ListBox.Root loading={true} className="customClass">
        Container
      </ListBox.Root>,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton')
  })
})
