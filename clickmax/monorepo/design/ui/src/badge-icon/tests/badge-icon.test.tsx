import { applyTailwind, render } from '../../../test/functions'
import * as Icons from '../../icons/icons-standalone'
import { BadgeIcon } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<BadgeIcon />', () => {
  it('should render badge icon component correctly with default variants | size: large; color: light', () => {
    const { getByTestId } = render(
      <BadgeIcon>
        <Icons.MessageQuestionCheckmark />
      </BadgeIcon>,
    )

    const sut = getByTestId('badge-icons')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-badge-icon', 'cm-badge-icon-large', 'cm-badge-icon-light')
    expect(sut).toHaveTextContent('BadgeIcon')
  })
})
