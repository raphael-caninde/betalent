import { applyTailwind, render } from '../../../test/functions'
import { Sidebar } from '../sidebar-standalone'

beforeAll(() => {
  applyTailwind()
})

describe('<Sidebar />', () => {
  it('should render Sidebar component correctly when open', () => {
    const { getByTestId } = render(<Sidebar open={true}>Sidebar</Sidebar>)

    const sut = getByTestId('sidebar')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('relative')
    expect(sut.firstChild).toHaveClass('cm-sidebar')
    expect(sut.firstChild).toHaveAttribute('data-open', 'true')
    expect(sut).toHaveTextContent('Sidebar')
  })

  it('should render Sidebar component correctly when closed', () => {
    const { getByTestId } = render(<Sidebar open={false}>Sidebar</Sidebar>)

    const sut = getByTestId('sidebar')

    expect(sut).toBeInTheDocument()
    expect(sut.firstChild).toHaveClass('cm-sidebar')
    expect(sut.firstChild).toHaveAttribute('data-open', 'false')
    expect(sut).toHaveTextContent('Sidebar')
  })

  it('should render Sidebar component correctly with custom classname', () => {
    const { getByTestId } = render(
      <Sidebar className="customClass" open={true}>
        Sidebar
      </Sidebar>,
    )

    const sut = getByTestId('sidebar')

    expect(sut).toBeInTheDocument()
    expect(sut.firstChild).toHaveClass('cm-sidebar', 'customClass')
    expect(sut.firstChild).toHaveAttribute('data-open', 'true')
    expect(sut).toHaveTextContent('Sidebar')
  })

  it('should render Sidebar component correctly with zIndex', () => {
    const { getByTestId } = render(
      <Sidebar zIndex={10} open={true}>
        Sidebar
      </Sidebar>,
    )

    const sut = getByTestId('sidebar')

    expect(sut).toBeInTheDocument()
    expect(sut.firstChild).toHaveClass('cm-sidebar')
    expect(sut.firstChild).toHaveAttribute('data-open', 'true')
    expect(sut.firstChild).toHaveStyle({ zIndex: 10 })
    expect(sut).toHaveTextContent('Sidebar')
  })
})
