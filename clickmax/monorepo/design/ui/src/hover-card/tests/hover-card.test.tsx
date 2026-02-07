import { applyTailwind, render } from '../../../test/functions'
import { HoverCard } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Trigger />', () => {
  it('should render hover card trigger component', () => {
    const { getByTestId } = render(
      <HoverCard.Root>
        <HoverCard.Trigger>hover-card-trigger</HoverCard.Trigger>
      </HoverCard.Root>,
    )

    const sut = getByTestId('hover-card-trigger')

    expect(sut).toBeInTheDocument()
  })
  it('should render hover card trigger component with custom className', () => {
    const { getByTestId, getByText } = render(
      <HoverCard.Root>
        <HoverCard.Trigger className="customClassName">trigger</HoverCard.Trigger>
      </HoverCard.Root>,
    )

    const sut = getByTestId('hover-card-trigger')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('trigger')

    expect(getByText('trigger')).toHaveClass('customClassName')
  })
})

describe('<Content />', () => {
  it('should render hover card content component', () => {
    const { getByTestId } = render(
      <div data-cm-component="hover-card-content">
        <HoverCard.Root>
          <HoverCard.Trigger>hover-card-content</HoverCard.Trigger>
          <HoverCard.Portal>
            <HoverCard.Content />
          </HoverCard.Portal>
        </HoverCard.Root>
      </div>,
    )

    const sut = getByTestId('hover-card-content')

    expect(sut).toBeInTheDocument()
  })
  it('should render hover card content component with custom className', () => {
    const { getByTestId } = render(
      <HoverCard.Root open>
        <HoverCard.Trigger className="customClassName">
          <button type="button">trigger</button>
        </HoverCard.Trigger>
        <HoverCard.Portal>
          <HoverCard.Content className="customClassName" />
        </HoverCard.Portal>
      </HoverCard.Root>,
    )

    const sut = getByTestId('hover-card-content')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('customClassName')
  })
})
