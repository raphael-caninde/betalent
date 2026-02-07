import { applyTailwind, render } from '../../../test/functions'
import { SectionBox } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Heading />', () => {
  it('should render title and subtitle', () => {
    const { getByTestId } = render(<SectionBox.Heading title="Title" subtitle="Subtitle" />)

    const sut = getByTestId('section-box-heading')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Title')
    expect(sut).toHaveTextContent('Subtitle')
  })

  it('should render title only', () => {
    const { getByTestId } = render(<SectionBox.Heading title="Title" />)

    const sut = getByTestId('section-box-heading')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Title')
    expect(sut).toHaveClass('w-full max-w-[287px]')
  })

  it('should render with custom className heading', () => {
    const { getByTestId } = render(
      <SectionBox.Heading title="Test Title" headingClassName="custom-class" />,
    )

    const sut = getByTestId('section-box-heading')

    expect(sut).toHaveClass('w-full max-w-[287px] custom-class')
  })
})

describe('<Assembled />', () => {
  it('should render title, subtitle and children', () => {
    const { getByTestId } = render(
      <SectionBox.Assembled title="Title" subtitle="Subtitle">
        <div>Children</div>
      </SectionBox.Assembled>,
    )
    const sut = getByTestId('section-box')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Title')
    expect(sut).toHaveTextContent('Subtitle')
    expect(sut).toHaveTextContent('Children')
  })

  it('should render title and children only', () => {
    const { getByTestId } = render(
      <SectionBox.Assembled title="Title">
        <div>Children</div>
      </SectionBox.Assembled>,
    )

    const sut = getByTestId('section-box')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Title')
    expect(sut).toHaveTextContent('Children')
    expect(sut).toHaveClass('cm-box flex justify-between gap-x-[232px]')
  })

  it('should render with custom className', () => {
    const { getByTestId } = render(
      <SectionBox.Assembled title="Test Title" rootClassName="custom-class">
        <div>Test Children</div>
      </SectionBox.Assembled>,
    )

    const sut = getByTestId('section-box')
    expect(sut).toHaveClass('cm-box flex justify-between gap-x-[232px] custom-class')
  })
})
