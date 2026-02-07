import { applyTailwind, render } from '../../../test/functions'
import { Header } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Header />', () => {
  it('should render assembled header component', async () => {
    const { getByTestId, findByText } = render(
      <Header.Assembled
        navigation="Navigation"
        title="Title"
        subtitle="Subtitle"
        description="description"
        actions={
          <>
            <p>Action 1</p>
            <p>Action 2</p>
          </>
        }
        buttonGroup={<p>Button</p>}
      />,
    )

    expect(getByTestId('header-root')).toBeInTheDocument()
    expect(await findByText('Navigation')).toBeInTheDocument()
    expect(await findByText('Title')).toBeInTheDocument()
    expect(await findByText('Subtitle')).toBeInTheDocument()
    expect(await findByText('description')).toBeInTheDocument()
    expect(await findByText('Action 1')).toBeInTheDocument()
    expect(await findByText('Action 2')).toBeInTheDocument()
    expect(await findByText('Button')).toBeInTheDocument()
  })

  it('should render header root component correctly', () => {
    const { getByTestId } = render(<Header.Root className="customClass">Container</Header.Root>)

    const sut = getByTestId('header-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header customClass')
    expect(sut).toHaveTextContent('Container')
  })

  it('should render header base component correctly', () => {
    const { getByTestId } = render(<Header.Base className="customClass">Container</Header.Base>)

    const sut = getByTestId('header-base')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-base customClass')
    expect(sut).toHaveTextContent('Container')
  })

  it('should render header content component correctly', () => {
    const { getByTestId } = render(<Header.Content className="customClass">Content</Header.Content>)

    const sut = getByTestId('header-content')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-content customClass')
    expect(sut).toHaveTextContent('Content')
  })

  it('should render header tabs component correctly', () => {
    const { getByTestId } = render(<Header.Tabs className="customClass">Tabs</Header.Tabs>)

    const sut = getByTestId('header-tabs')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-tabs customClass')
    expect(sut).toHaveTextContent('Tabs')
  })

  it('should render header navigation component correctly', () => {
    const { getByTestId } = render(
      <Header.Navigation className="customClass">Navigation</Header.Navigation>,
    )

    const sut = getByTestId('header-navigation')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-navigation customClass')
    expect(sut).toHaveTextContent('Navigation')
  })

  it('should render header title component correctly', () => {
    const { getByTestId } = render(<Header.Title className="customClass">Title</Header.Title>)

    const sut = getByTestId('header-title')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-title customClass')
    expect(sut).toHaveTextContent('Title')
  })

  it('should render header subtitle component correctly', () => {
    const { getByTestId } = render(
      <Header.Subtitle className="customClass">Subtitle</Header.Subtitle>,
    )

    const sut = getByTestId('header-subtitle')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-subtitle customClass')
    expect(sut).toHaveTextContent('Subtitle')
  })

  it('should render header description component correctly', () => {
    const { getByTestId } = render(
      <Header.Description className="customClass">Description</Header.Description>,
    )

    const sut = getByTestId('header-description')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-description customClass')
    expect(sut).toHaveTextContent('Description')
  })

  it('should render header heading component correctly', () => {
    const { getByTestId } = render(<Header.Heading className="customClass">Heading</Header.Heading>)

    const sut = getByTestId('header-heading')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-heading customClass')
    expect(sut).toHaveTextContent('Heading')
  })

  it('should render header actions component correctly', () => {
    const { getByTestId } = render(<Header.Actions className="customClass">Actions</Header.Actions>)

    const sut = getByTestId('header-actions')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-actions customClass')
    expect(sut).toHaveTextContent('Actions')
  })

  it('should render header button group component correctly', () => {
    const { getByTestId } = render(
      <Header.ButtonGroup className="customClass">ButtonGroup</Header.ButtonGroup>,
    )

    const sut = getByTestId('header-button-group')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-header-button-group customClass')
    expect(sut).toHaveTextContent('ButtonGroup')
  })

  it('should render assembled header component with loading correctly', () => {
    const { getByTestId } = render(
      <Header.Assembled
        loading={true}
        navigation={<p>Navigation</p>}
        title="Title"
        subtitle="Subtitle"
        description="description"
        actions={
          <>
            <p>Action 1</p>
            <p>Action 2</p>
          </>
        }
      />,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton')
  })

  it('should render header root component with loading correctly', () => {
    const { getByTestId } = render(
      <Header.Root loading={true} className="customClass">
        Container
      </Header.Root>,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton')
  })
})
