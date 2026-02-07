import { applyTailwind, render } from '../../../test/functions'
import { Tabs } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<TabsGroup />', () => {
  it('should render tabs group component', () => {
    const { getByTestId } = render(<Tabs.TabsGroup>Tabs Group</Tabs.TabsGroup>)

    const sut = getByTestId('tabs-group')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-tabs-group')
    expect(sut).toHaveTextContent('Tabs Group')
  })
  it('should render tabs group component with custom className', () => {
    const { getByTestId } = render(
      <Tabs.TabsGroup className="customClassName">Tabs Group</Tabs.TabsGroup>,
    )

    const sut = getByTestId('tabs-group')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-tabs-group customClassName')
    expect(sut).toHaveTextContent('Tabs Group')
  })
})

describe('<TabsItem />', () => {
  it('should render tabs group component', () => {
    const { getByTestId } = render(
      <Tabs.TabItem active>
        <a href="#link">Tabs Item</a>
      </Tabs.TabItem>,
    )

    const sut = getByTestId('tabs-item')
    expect(sut.tagName).toEqual('A')
    expect(sut).toHaveAttribute('href', '#link')
    expect(sut).toHaveAttribute('data-state', 'true')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-tabs-item')
    expect(sut).toHaveTextContent('Tabs Item')
  })

  it('should render tabs group component with custom className and inactive data attribute', () => {
    const { getByTestId } = render(
      <Tabs.TabItem className="customClassName" active={false}>
        <a className="linkClassName" href="#link">
          Tabs Item
        </a>
      </Tabs.TabItem>,
    )

    const sut = getByTestId('tabs-item')
    expect(sut.tagName).toEqual('A')
    expect(sut).toHaveAttribute('href', '#link')
    expect(sut).toHaveAttribute('data-state', 'false')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-tabs-item customClassName linkClassName')
    expect(sut).toHaveTextContent('Tabs Item')
  })
})
