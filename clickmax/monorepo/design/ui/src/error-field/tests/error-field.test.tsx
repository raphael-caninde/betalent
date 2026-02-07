import { applyTailwind, render } from '../../../test/functions'
import { ErrorField } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<ErrorField />', () => {
  it('should render text-error component', () => {
    const { getByTestId } = render(<ErrorField>text-error</ErrorField>)

    const sut = getByTestId('error-field')

    expect(sut).toBeInTheDocument()
  })
  it('should render text-error component with custom className', () => {
    const { getByTestId } = render(<ErrorField className="customClassName">text-error</ErrorField>)

    const sut = getByTestId('error-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('customClassName')
  })
})
