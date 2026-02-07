import { applyTailwind, render } from '../../../test/functions'
import { Skeleton } from '../index'

beforeAll(() => {
  applyTailwind()
})

describe('<Skeleton />', () => {
  it('should render skeleton component correctly', () => {
    const { getByTestId } = render(<Skeleton className="customClass" />)

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton customClass')
  })
})
