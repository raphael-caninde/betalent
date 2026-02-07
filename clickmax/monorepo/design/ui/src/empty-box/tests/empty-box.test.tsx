import { applyTailwind, render, screen } from '../../../test/functions'
import { EmptyBox } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<EmptyBox />', () => {
  it('should render the empty-box component correctly', () => {
    render(
      <EmptyBox.Box
        title="Test Title"
        subtitle="Test Subtitle"
        button={<button type="button">Test Button</button>}
      />,
    )

    expect(screen.getByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('Test Subtitle')).toBeInTheDocument()
    expect(screen.getByText('Test Button')).toBeInTheDocument()
  })

  it('should have the correct with custom className', () => {
    const { container } = render(
      <EmptyBox.Box
        title="Test Title"
        subtitle="Test Subtitle"
        button={<button type="button">Test Button</button>}
        className="test-class"
      />,
    )

    expect(container.firstChild).toHaveClass('cm-empty-box')
    expect(container.firstChild).toHaveClass('test-class')
  })
})

describe('<EmptyCard />', () => {
  it('should render the EmptyCard component with title, descriptions, and optional badgeText', () => {
    render(
      <EmptyBox.Card
        title="Test Title"
        descriptions={['Description 1', 'Description 2']}
        badgeText="Test Badge"
      />,
    )

    expect(screen.getByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('Description 1')).toBeInTheDocument()
    expect(screen.getByText('Description 2')).toBeInTheDocument()
    expect(screen.getByText('Test Badge')).toBeInTheDocument()
  })

  it('should not render the badge if badgeText is not provided', () => {
    render(<EmptyBox.Card title="Test Title" descriptions={['Description 1', 'Description 2']} />)

    expect(screen.queryByText('Test Badge')).not.toBeInTheDocument()
  })

  it('should have the correct with custom className', () => {
    const { container } = render(
      <EmptyBox.Card
        title="Test Title"
        descriptions={['Description 1', 'Description 2']}
        className="test-class"
      />,
    )

    expect(container.firstChild).toHaveClass('cm-empty-box-card')
    expect(container.firstChild).toHaveClass('test-class')
  })
})
