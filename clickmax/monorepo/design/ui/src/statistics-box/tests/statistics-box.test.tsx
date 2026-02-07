import { applyTailwind, fireEvent, render } from '../../../test/functions'
import { StatisticsBox } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<StatisticsBox />', () => {
  describe('<Assembled />', () => {
    it('should render correctly', () => {
      const { getByTestId } = render(
        <StatisticsBox.Assembled
          title="Title"
          rate={3.5}
          subtitle="Subtitle"
          value="500"
          badgeType="ascendent"
        />,
      )

      expect(getByTestId('statistics-box')).toBeInTheDocument()
    })

    it('should render assembled component with loading correctly', () => {
      const { getByTestId } = render(
        <StatisticsBox.Assembled
          loading={true}
          title="Title"
          rate={3.5}
          subtitle="Subtitle"
          value="500"
          badgeType="ascendent"
        />,
      )

      const sut = getByTestId('skeleton-root')

      expect(sut).toBeInTheDocument()
      expect(sut).toHaveClass('cm-skeleton')
    })
  })

  describe('<Heading />', () => {
    it('should render heading correctly', () => {
      const { getByTestId } = render(<StatisticsBox.Heading title="Title" subtitle="Subtitle" />)

      const sut = getByTestId('statistics-box-heading')
      fireEvent.click(sut)

      expect(sut).toBeInTheDocument()
      expect(sut).toHaveTextContent('Title')
      expect(sut).toHaveTextContent('Subtitle')
    })
  })
})
