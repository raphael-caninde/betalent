import { applyTailwind, render } from '../../../test/functions'
import { Modal } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Trigger />', () => {
  it('should render modal trigger component', () => {
    const { getByTestId } = render(
      <Modal.Root>
        <Modal.Trigger>
          <button type="button">trigger</button>
        </Modal.Trigger>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-trigger')

    expect(sut).toBeInTheDocument()
  })

  it('should render modal trigger component with custom className', () => {
    const { getByTestId } = render(
      <Modal.Root>
        <Modal.Trigger className="customClassName">
          <button type="button">trigger</button>
        </Modal.Trigger>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-trigger')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('trigger')
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Overlay />', () => {
  it('should render modal overlay component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Overlay>
          <div>modal-overlay</div>
        </Modal.Overlay>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-overlay')

    expect(sut).toBeInTheDocument()
  })
})

describe('<Content />', () => {
  it('should render modal content component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Overlay>
          <Modal.Portal>
            <Modal.Content>
              <div>modal-content</div>
            </Modal.Content>
          </Modal.Portal>
        </Modal.Overlay>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-content')

    expect(sut).toBeInTheDocument()
  })

  it('should render modal content component with custom className', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Overlay>
          <Modal.Portal>
            <Modal.Content className="customClassName">
              <div>content</div>
            </Modal.Content>
          </Modal.Portal>
        </Modal.Overlay>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-content')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('content')
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Cancel />', () => {
  it('should render modal cancel component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Cancel>
            <button type="button">cancel</button>
          </Modal.Cancel>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-cancel')

    expect(sut).toBeInTheDocument()
  })

  it('should render modal cancel component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Cancel className="customClassName">
            <button type="button">cancel</button>
          </Modal.Cancel>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-cancel')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('cancel')
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Action />', () => {
  it('should render modal Action component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Action>
            <button type="button">action</button>
          </Modal.Action>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-action')

    expect(sut).toBeInTheDocument()
  })

  it('should render modal Action component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Action className="customClassName">
            <button type="button">action</button>
          </Modal.Action>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-action')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('action')
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Title />', () => {
  it('should render modal Title component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Title>
            <button type="button">Title</button>
          </Modal.Title>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-title')

    expect(sut).toBeInTheDocument()
  })

  it('should render modal Title component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Title className="customClassName">
            <button type="button">Title</button>
          </Modal.Title>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-title')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Title')
    expect(sut).toHaveClass('customClassName')
  })
})

describe('<Description />', () => {
  it('should render modal Description component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Description>
            <button type="button">Description</button>
          </Modal.Description>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-description')

    expect(sut).toBeInTheDocument()
  })

  it('should render modal Description component', () => {
    const { getByTestId } = render(
      <Modal.Root open>
        <Modal.Content>
          <Modal.Description className="customClassName">
            <button type="button">Description</button>
          </Modal.Description>
        </Modal.Content>
      </Modal.Root>,
    )

    const sut = getByTestId('modal-description')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Description')
    expect(sut).toHaveClass('customClassName')
  })
})
