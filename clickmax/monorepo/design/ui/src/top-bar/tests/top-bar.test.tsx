import { vitest } from 'vitest'
import { applyTailwind, fireEvent, render } from '../../../test/functions'
import { AlertBar } from '../alert-bar'
import { TopBar } from '../index'

beforeAll(() => {
  applyTailwind()
})

describe('<AlertBar />', () => {
  it('should render alertBar component with error color scheme', () => {
    const onClickCloseAlert = vitest.fn()
    const { getByTestId } = render(
      <AlertBar
        colorScheme="error"
        message="Error message"
        width="100%"
        onClick={onClickCloseAlert}
      />,
    )

    const sut = getByTestId('alert-top-bar')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Error message')
    expect(sut).toHaveStyle({ width: '100%' })
  })

  it('should render alertBar component with deafult color scheme', () => {
    const onClickCloseAlert = vitest.fn()
    const { getByTestId } = render(
      <AlertBar message="Error message" width="100%" onClick={onClickCloseAlert} />,
    )

    const sut = getByTestId('alert-top-bar')
    expect(sut).toHaveClass('cm-top-bar-alert-yellow')

    expect(sut).toBeInTheDocument()
  })

  it('should render alertBar component with alert color scheme', () => {
    const onClickCloseAlert = vitest.fn()
    const { getByTestId } = render(
      <AlertBar
        colorScheme="alert"
        message="Alert message"
        width="100%"
        onClick={onClickCloseAlert}
      />,
    )

    const sut = getByTestId('alert-top-bar')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Alert message')
    expect(sut).toHaveStyle({ width: '100%' })
  })

  it('should call onClick when close button is clicked', () => {
    const onClickCloseAlert = vitest.fn()
    const { getByRole } = render(
      <AlertBar
        colorScheme="error"
        message="Error message"
        width="100%"
        onClick={onClickCloseAlert}
      />,
    )

    fireEvent.click(getByRole('button'))

    expect(onClickCloseAlert).toHaveBeenCalled()
  })

  it('should render link if provided', () => {
    const onClickCloseAlert = vitest.fn()
    const { getByTestId } = render(
      <AlertBar
        colorScheme="error"
        message="Error message"
        link={<a href="/">Link</a>}
        width="100%"
        onClick={onClickCloseAlert}
      />,
    )

    const sut = getByTestId('alert-top-bar')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Link')
  })
})

describe('<TopBar />', () => {
  it('should render TopBar component with visible top bar', () => {
    const { getByTestId } = render(
      <TopBar
        bannerType="error"
        message="Error message"
        visibleBar={true}
        loading={100}
        paddingBeforeScrolling="px-4"
      />,
    )

    const sut = getByTestId('root-top-bar')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveStyle({ height: '8px' })
  })

  it('should render TopBar component with AlertBar', () => {
    const { getByTestId } = render(
      <TopBar
        bannerType="error"
        message="Error message"
        visibleBar={false}
        loading={100}
        paddingBeforeScrolling="px-4"
      />,
    )

    const sut = getByTestId('alert-top-bar')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Error message')
  })

  it('should call setVisibleTopBar when AlertBar is clicked', () => {
    const { getByTestId, getByRole } = render(
      <TopBar
        bannerType="error"
        message="Error message"
        visibleBar={false}
        loading={100}
        paddingBeforeScrolling="px-4"
      />,
    )

    const sut = getByTestId('root-top-bar')

    fireEvent.click(getByRole('button'))

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveStyle({ height: '8px' })
  })

  it('should call setVisibleTopBar when AlertBar is clicked', () => {
    const { getByTestId } = render(<TopBar bannerType="error" message="Error message" />)

    const sut = getByTestId('root-top-bar')

    expect(sut).toBeInTheDocument()

    expect(sut.firstChild).toHaveClass('px-4')

    expect(sut.firstChild).toHaveStyle({ width: '0' })
    expect(sut.firstChild?.firstChild).toHaveStyle({ width: '100%' })
    expect(sut).toHaveStyle({ height: '8px' })
    expect(sut).not.toHaveTextContent('Error message')
  })

  it('should toggle visibleTopbar state when AlertBar is clicked', () => {
    const { getByTestId } = render(
      <TopBar
        bannerType="error"
        message="Error message"
        visibleBar={false}
        loading={100}
        paddingBeforeScrolling="px-4"
      />,
    )

    const sut = getByTestId('root-top-bar')

    fireEvent.click(getByTestId('alert-top-bar'))

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveStyle({ height: '0px' })
  })

  it('should set padding to empty string when AlertBar is clicked and scroll position is more than 30', () => {
    window.scrollY = 31

    const { getByTestId } = render(
      <TopBar
        bannerType="error"
        message="Error message"
        visibleBar={false}
        loading={100}
        paddingBeforeScrolling="px-4"
      />,
    )

    fireEvent.click(getByTestId('alert-top-bar'))

    const sut = getByTestId('root-top-bar')

    expect(sut).toBeInTheDocument()
    expect(sut).not.toHaveStyle({ padding: '' })
  })
})
