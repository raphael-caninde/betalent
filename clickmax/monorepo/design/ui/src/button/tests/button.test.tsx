import { applyTailwind, render } from '../../../test/functions'
import { Button } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Button />', () => {
  it('should render button component correctly with default variants | size: small; variant: solid; color: primary', () => {
    const { getByTestId } = render(<Button>Button</Button>)

    const sut = getByTestId('button')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-btn', 'cm-btn-small', 'cm-btn-solid-primary')
    expect(sut).toHaveTextContent('Button')
  })

  it('should render button component as child correctly', () => {
    const { getByTestId } = render(
      <Button asChild>
        <a href="#link">Link</a>
      </Button>,
    )

    const sut = getByTestId('button')

    expect(sut.tagName).toEqual('A')
    expect(sut).toHaveClass('cm-btn', 'cm-btn-small', 'cm-btn-solid-primary')
    expect(sut).toHaveAttribute('href', '#link')
    expect(sut).toHaveTextContent('Link')
  })

  it('should render button component as child correctly with custom classname', () => {
    const { getByTestId } = render(
      <Button className="customClass" asChild>
        <a href="#link">Link</a>
      </Button>,
    )

    const sut = getByTestId('button')

    expect(sut.tagName).toEqual('A')
    expect(sut).toHaveClass('cm-btn', 'cm-btn-small', 'cm-btn-solid-primary', 'customClass')
    expect(sut).toHaveAttribute('href', '#link')
    expect(sut).toHaveTextContent('Link')
  })

  it('should render button component correctly with isLoading', () => {
    const { getByTestId } = render(
      <Button isLoading>
        <a href="#link">Link</a>
      </Button>,
    )

    const sut = getByTestId('button')
    const sut2 = getByTestId('spinner')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-btn', 'cm-btn-small', 'cm-btn-solid-primary')
    expect(sut).toHaveTextContent('Spinner')
    expect(sut).toHaveTextContent('Loading...')
    expect(sut2).toBeInTheDocument()
  })

  it('should render button component correctly when disabled', () => {
    const { getByTestId } = render(
      <Button disabled={true}>
        <a href="#link">Link</a>
      </Button>,
    )

    const sut = getByTestId('button')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-btn', 'cm-btn-small', 'cm-btn-solid-primary', 'cm-btn-disabled')
  })
})
