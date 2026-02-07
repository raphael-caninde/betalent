import { applyTailwind, render } from '../../../test/functions'
import { Spinner } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Spinner />', () => {
  it('should render spinner component correctly', () => {
    const { getByTestId } = render(<Spinner />)

    const sut = getByTestId('spinner')
    const sut2 = sut.querySelector('.cm-spinner')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Spinner')
    expect(sut).toHaveTextContent('Loading...')
    expect(sut2).toHaveClass('cm-spinner')
  })
})
