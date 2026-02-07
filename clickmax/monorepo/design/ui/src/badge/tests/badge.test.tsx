import { applyTailwind, render } from '../../../test/functions'
import { Badge } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Badge />', () => {
  it('should render badge component correctly with green color scheme', () => {
    const { getByTestId } = render(<Badge colorScheme="green">badge</Badge>)

    const sut = getByTestId('badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('badge')
    expect(sut).toHaveClass('cm-badge cm-badge-green')
  })

  it('should render badge component correctly with red color scheme', () => {
    const { getByTestId } = render(<Badge colorScheme="red">badge</Badge>)

    const sut = getByTestId('badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('badge')
    expect(sut).toHaveClass('cm-badge cm-badge-red')
  })

  it('should render badge component correctly with gray color scheme', () => {
    const { getByTestId } = render(<Badge colorScheme="gray">badge</Badge>)

    const sut = getByTestId('badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('badge')
    expect(sut).toHaveClass('cm-badge cm-badge-gray')
  })

  it('should render badge component correctly with custom class name', () => {
    const { getByTestId } = render(
      <Badge colorScheme="gray" className="customClass">
        badge
      </Badge>,
    )

    const sut = getByTestId('badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('badge')
    expect(sut).toHaveClass('cm-badge cm-badge-gray customClass')
  })
})
