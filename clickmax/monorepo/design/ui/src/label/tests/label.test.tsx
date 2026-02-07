import { applyTailwind, render } from '../../../test/functions'
import { Label } from '../label-standalone'

beforeAll(() => {
  applyTailwind()
})

describe('<Label />', () => {
  it('should render label component', () => {
    const { getByTestId } = render(<Label>label</Label>)

    const sut = getByTestId('label')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-label')
  })

  it('should render label component required', () => {
    const { getByTestId } = render(<Label required>label</Label>)

    const sut = getByTestId('label')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('*')
  })

  it('should render label component with custom className', () => {
    const { getByTestId } = render(<Label className="custom-className">label</Label>)

    const sut = getByTestId('label')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('custom-className')
  })

  it('should render label component with htmlFor', () => {
    const { getByTestId } = render(<Label htmlFor="first-input">label</Label>)

    const sut = getByTestId('label')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveAttribute('for', 'first-input')
  })
})
