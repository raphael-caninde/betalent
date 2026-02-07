import { applyTailwind, render } from '../../../test/functions'
import { StatisticsBadge } from '../statistics-badge-standalone'

beforeAll(() => {
  applyTailwind()
})

describe('<StatisticsBadge />', () => {
  it('should render statistics-badge component with type ascendent', () => {
    const { getByTestId } = render(<StatisticsBadge rate={5} type="ascendent" />)

    const sut = getByTestId('statistics-badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-badge cm-badge-green')
  })

  it('should render statistics-badge component correctly with type descendent', () => {
    const { getByTestId } = render(<StatisticsBadge rate={5} type="descendent" />)

    const sut = getByTestId('statistics-badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-badge cm-badge-red')
  })

  it('should render statistics-badge component correctly with type neutral', () => {
    const { getByTestId } = render(<StatisticsBadge rate={5} type="neutral" />)

    const sut = getByTestId('statistics-badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-badge cm-badge-gray')
  })

  it('should render statistics-badge component correctly with custom classname', () => {
    const { getByTestId } = render(
      <StatisticsBadge className="customClass" rate={5} type="neutral" />,
    )

    const sut = getByTestId('statistics-badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-badge cm-badge-gray customClass')
  })

  it('should render statistics-badge component correctly with default rate', () => {
    const { getByTestId } = render(<StatisticsBadge className="customClass" type="neutral" />)

    const sut = getByTestId('statistics-badge')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-badge cm-badge-gray customClass')
    expect(sut).toHaveTextContent('0%')
    expect(sut).toHaveTextContent('Neutral Arrow')
  })
})
