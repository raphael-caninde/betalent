import { applyTailwind, render } from '../../../test/functions'
import { BoxBodyText, BoxItemSubtitle, BoxItemTitle, BoxRoot, BoxTitle } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Box />', () => {
  it('should render box root component correctly', () => {
    const { getByTestId } = render(<BoxRoot className="customClass">Container</BoxRoot>)

    const sut = getByTestId('box-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-box customClass')
    expect(sut).toHaveTextContent('Container')
  })

  it('should render box title component correctly', () => {
    const { getByTestId } = render(<BoxTitle className="customClass">Title</BoxTitle>)

    const sut = getByTestId('box-title')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-box-title customClass')
    expect(sut).toHaveTextContent('Title')
  })

  it('should render box body text component correctly', () => {
    const { getByTestId } = render(<BoxBodyText className="customClass">Body</BoxBodyText>)

    const sut = getByTestId('box-body-text')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-box-body-text customClass')
    expect(sut).toHaveTextContent('Body')
  })

  it('should render box item title component correctly', () => {
    const { getByTestId } = render(<BoxItemTitle className="customClass">itemTitle</BoxItemTitle>)

    const sut = getByTestId('box-item-title')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-box-item-title customClass')
    expect(sut).toHaveTextContent('itemTitle')
  })

  it('should render box container component correctly', () => {
    const { getByTestId } = render(
      <BoxItemSubtitle className="customClass">itemSubtitle</BoxItemSubtitle>,
    )

    const sut = getByTestId('box-item-subtitle')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-box-item-subtitle customClass')
    expect(sut).toHaveTextContent('itemSubtitle')
  })

  it('should render box root component with loading correctly', () => {
    const { getByTestId } = render(<BoxRoot loading={true}>Container</BoxRoot>)

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton')
  })
})
