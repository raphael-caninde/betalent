import { vitest } from 'vitest'
import { applyTailwind, fireEvent, render } from '../../../test/functions'
import { ToggleVisibilityButton } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<ToggleVisibilityButton />', () => {
  it('should toggle button properly', () => {
    const onToggleVisibilityMock = vitest.fn()

    const { getByTestId } = render(
      <ToggleVisibilityButton visible={false} onToggleVisibility={onToggleVisibilityMock} />,
    )

    const sut = getByTestId('statistics-box-toggle-visibility')
    fireEvent.click(sut)

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Eye Visible Icon')
    expect(onToggleVisibilityMock).toHaveBeenCalledWith(true)
  })
})
