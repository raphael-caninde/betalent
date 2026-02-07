import { applyTailwind, render } from '../../../test/functions'
import { ContextualBox } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<ContextualBox />', () => {
  it('should render assembled contextual box', () => {
    const { getByTestId } = render(
      <ContextualBox.Assembled
        cta="CTA"
        imagePath="path"
        subtitle="Subtitle"
        title="Title"
        onCtaClick={() => undefined}
      />,
    )

    const sut = getByTestId('contextual-box')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('CTA')
    expect(sut).toHaveTextContent('Subtitle')
    expect(sut).toHaveTextContent('Title')
  })

  it('should render assembled contextual box component with loading correctly', () => {
    const { getByTestId } = render(
      <ContextualBox.Assembled
        loading={true}
        cta="CTA"
        imagePath="path"
        subtitle="Subtitle"
        title="Title"
        onCtaClick={() => undefined}
      />,
    )

    const sut = getByTestId('skeleton-root')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-skeleton')
  })
})
