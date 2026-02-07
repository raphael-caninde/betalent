import { applyTailwind, render } from '../../../test/functions'
import { Dropdown } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Trigger />', () => {
  it('should render dropdown trigger component', () => {
    const { getByTestId } = render(
      <div data-cm-component="dropdown-trigger">
        <Dropdown.Root>
          <Dropdown.Trigger>dropdown-trigger</Dropdown.Trigger>
        </Dropdown.Root>
      </div>,
    )

    const sut = getByTestId('dropdown-trigger')

    expect(sut).toBeInTheDocument()
  })
  it('should render dropdown trigger component with custom className', () => {
    const { getByTestId, getByText } = render(
      <Dropdown.Root>
        <Dropdown.Trigger className="customClassName">
          <button type="button">trigger</button>
        </Dropdown.Trigger>
      </Dropdown.Root>,
    )

    const sut = getByTestId('dropdown-trigger')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('trigger')

    expect(getByText('trigger')).toHaveClass('customClassName')
  })
})

describe('<Content />', () => {
  it('should render dropdown content component with custom className', () => {
    const { getByTestId } = render(
      <Dropdown.Root open>
        <Dropdown.Trigger className="customClassName">
          <button type="button">trigger</button>
        </Dropdown.Trigger>
        <Dropdown.Content className="customClassName" />
      </Dropdown.Root>,
    )

    const sut = getByTestId('dropdown-content')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Item />', () => {
  it('should render dropdown item component with custom className', () => {
    const { getByTestId } = render(
      <Dropdown.Root open>
        <Dropdown.Trigger>
          <button type="button">trigger</button>
        </Dropdown.Trigger>
        <Dropdown.Content>
          <Dropdown.Item className="customClassName">content</Dropdown.Item>
        </Dropdown.Content>
      </Dropdown.Root>,
    )

    const sut = getByTestId('dropdown-item')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Label />', () => {
  it('should render dropdown label component with custom className', () => {
    const { getByTestId } = render(
      <Dropdown.Root open>
        <Dropdown.Trigger>
          <button type="button">trigger</button>
        </Dropdown.Trigger>
        <Dropdown.Content>
          <Dropdown.Label className="customClassName">
            <div>label</div>
          </Dropdown.Label>
        </Dropdown.Content>
      </Dropdown.Root>,
    )

    const sut = getByTestId('dropdown-label')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Separator />', () => {
  it('should render dropdown separator component with custom className', () => {
    const { getByTestId } = render(
      <Dropdown.Root open>
        <Dropdown.Trigger>
          <button type="button">trigger</button>
        </Dropdown.Trigger>
        <Dropdown.Portal>
          <Dropdown.Content>
            <Dropdown.Label>
              <div>label</div>
            </Dropdown.Label>
            <Dropdown.Separator className="customClassName" />
          </Dropdown.Content>
        </Dropdown.Portal>
      </Dropdown.Root>,
    )

    const sut = getByTestId('dropdown-separator')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('customClassName')
  })
})
