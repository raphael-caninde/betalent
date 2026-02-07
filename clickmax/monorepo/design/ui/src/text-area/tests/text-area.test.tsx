import { vitest } from 'vitest'
import { applyTailwind, fireEvent, render } from '../../../test/functions'
import { TextArea } from '../text-area-standalone'

beforeAll(() => {
  applyTailwind()
})

describe('<Field />', () => {
  it('should render text area component', () => {
    const { getByTestId } = render(<TextArea />)

    const sut = getByTestId('text-area')

    expect(sut).toBeInTheDocument()
  })

  it('should render text area component with custom placeholder correctly', () => {
    const customPlaceholder = 'Custom Placeholder'
    const { getByTestId } = render(<TextArea placeholder={customPlaceholder} />)

    const sut = getByTestId('text-area-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveAttribute('placeholder', customPlaceholder)
  })

  it('should render text area with small size', () => {
    const { getByTestId } = render(<TextArea size="small" />)

    expect(getByTestId('text-area')).toHaveClass('cm-text-area-small')
  })

  it('should render text area with medium size', () => {
    const { getByTestId } = render(<TextArea size="medium" />)

    expect(getByTestId('text-area')).toHaveClass('cm-text-area-medium')
  })

  it('should render text area with color schemes', () => {
    const { getByTestId } = render(<TextArea colorScheme="primary" />)

    expect(getByTestId('text-area')).toHaveClass('cm-text-area-solid-primary')
  })

  it('should render text area when error is true', () => {
    const { getByTestId } = render(<TextArea error />)

    expect(getByTestId('text-area')).toHaveClass('cm-text-area-error')
  })

  it('should render text area correctly when there is a text error', () => {
    const { getByTestId } = render(<TextArea textError="text error" />)

    const sut = getByTestId('error-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('text error')
  })

  it('should render text area when disabled', () => {
    const onChange = vitest.fn()
    const { getByTestId } = render(<TextArea disabled />)

    const sut = getByTestId('text-area-field')

    expect(sut).toHaveClass('cm-text-area-disabled')
    fireEvent.change(sut, { target: { value: 'test' } })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('should render text area correctly when there is a text count', () => {
    const { getByTestId } = render(<TextArea maxLength={255} />)

    const sut = getByTestId('text-area-count')

    expect(sut).toBeInTheDocument()
  })

  it('should have the text and call onChange', () => {
    const onChange = vitest.fn()
    const { getByTestId } = render(<TextArea onChange={onChange} />)

    const sut = getByTestId('text-area-field')

    fireEvent.change(sut, { target: { value: 'test' } })
    expect(onChange).toHaveBeenCalled()
    expect(sut).toHaveDisplayValue('test')
  })
})
