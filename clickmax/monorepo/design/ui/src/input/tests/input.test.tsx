import { vitest } from 'vitest'
import { applyTailwind, fireEvent, render } from '../../../test/functions'
import { Icons } from '../../icons'
import { Input } from '..'

beforeAll(() => {
  applyTailwind()
})

describe('<Input.Field />', () => {
  it('should render input component', () => {
    const { getByTestId } = render(<Input.Field />)

    const sut = getByTestId('input-field')

    expect(sut).toBeInTheDocument()
  })

  it('should render input component with custom placeholder correctly', () => {
    const customPlaceholder = 'Custom Placeholder'
    const { getByTestId } = render(<Input.Field placeholder={customPlaceholder} />)

    const sut = getByTestId('input-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveAttribute('placeholder', customPlaceholder)
  })

  it('should render input with small size', () => {
    const { getByTestId } = render(<Input.Field size="small" />)

    expect(getByTestId('input-field')).toHaveClass('cm-input-small')
  })

  it('should render input with medium size', () => {
    const { getByTestId } = render(<Input.Field size="medium" />)

    expect(getByTestId('input-field')).toHaveClass('cm-input-medium')
  })

  it('should render input with color schemes', () => {
    const { getByTestId } = render(<Input.Field colorScheme="primary" />)

    expect(getByTestId('input-field')).toHaveClass('cm-input-solid-primary')
  })

  it('should render input when error is true', () => {
    const { getByTestId } = render(<Input.Field error />)

    expect(getByTestId('input-field')).toHaveClass('cm-input-error')
  })

  it('should render input correctly when there is a text error', () => {
    const { getByTestId } = render(<Input.Field textError="text error" />)

    const sut = getByTestId('error-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('text error')
  })

  it('should render input when disabled', () => {
    const onChange = vitest.fn()
    const { getByTestId } = render(<Input.Field disabled />)

    const sut = getByTestId('input-field')

    expect(sut).toHaveClass('cm-input-disabled')
    fireEvent.change(sut, { target: { value: 'test' } })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('should have the text and call onChange', () => {
    const onChange = vitest.fn()
    const { getByTestId } = render(<Input.Field onChange={onChange} />)

    const sut = getByTestId('input-field')

    fireEvent.change(sut, { target: { value: 'test' } })
    expect(onChange).toHaveBeenCalled()
    expect(sut).toHaveDisplayValue('test')
  })
})

describe('<Input.Pattern />', () => {
  it('should render input component', () => {
    const { getByTestId } = render(<Input.Pattern format="(##) #####-####" />)

    const sut = getByTestId('input-pattern-field')

    expect(sut).toBeInTheDocument()
  })

  it('should render input component with custom placeholder correctly', () => {
    const customPlaceholder = 'Custom Placeholder'
    const { getByTestId } = render(
      <Input.Pattern format="(##) #####-####" placeholder={customPlaceholder} />,
    )

    const sut = getByTestId('input-pattern-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveAttribute('placeholder', customPlaceholder)
  })

  it('should render input with small size', () => {
    const { getByTestId } = render(<Input.Pattern format="(##) #####-####" size="small" />)

    expect(getByTestId('input-pattern-field')).toHaveClass('cm-input-small')
  })

  it('should render input with medium size', () => {
    const { getByTestId } = render(<Input.Pattern format="(##) #####-####" size="medium" />)

    expect(getByTestId('input-pattern-field')).toHaveClass('cm-input-medium')
  })

  it('should render input with color schemes', () => {
    const { getByTestId } = render(<Input.Pattern format="(##) #####-####" colorScheme="primary" />)

    expect(getByTestId('input-pattern-field')).toHaveClass('cm-input-solid-primary')
  })

  it('should render input when error is true', () => {
    const { getByTestId } = render(<Input.Pattern format="(##) #####-####" error />)

    expect(getByTestId('input-pattern-field')).toHaveClass('cm-input-error')
  })

  it('should render input correctly when there is a text error', () => {
    const { getByTestId } = render(
      <Input.Pattern format="(##) #####-####" textError="text error" />,
    )

    const sut = getByTestId('error-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('text error')
  })

  it('should render disabled input', () => {
    const onChange = vitest.fn()
    const { getByTestId } = render(
      <Input.Pattern disabled format="(##) #####-####" onChange={onChange} />,
    )

    const sut = getByTestId('input-pattern-field')

    expect(sut).toHaveClass('cm-input-disabled')
  })

  it('should have the text, mask and call onChange', () => {
    const onChange = vitest.fn()
    const { getByTestId } = render(<Input.Pattern format="(##) #####-####" onChange={onChange} />)

    const sut = getByTestId('input-pattern-field')

    fireEvent.change(sut, { target: { value: '12345678910' } })
    expect(onChange).toHaveBeenCalled()
    expect(sut).toHaveDisplayValue('(12) 34567-8910')
  })
})

describe('<Input.Adornment />', () => {
  it('should render input Adornment component', () => {
    const { getByTestId } = render(
      <Input.Adornment side="left">
        <Icons.CreditCard />
      </Input.Adornment>,
    )

    const sut = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
  })

  it('should render input Adornment with left element', () => {
    const { getByTestId } = render(
      <Input.Adornment side="left">
        <Icons.CreditCard />
      </Input.Adornment>,
    )

    const sut = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-input-adornment')
    expect(sut).toHaveAttribute('data-side', 'left')
  })

  it('should render input Adornment with right element', () => {
    const { getByTestId } = render(
      <Input.Adornment side="right">
        <Icons.CreditCard />
      </Input.Adornment>,
    )

    const sut = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-input-adornment')
    expect(sut).toHaveAttribute('data-side', 'right')
  })

  it('should render input Adornment with right element and custom classname', () => {
    const { getByTestId } = render(
      <Input.Adornment side="right" className="customClass">
        <Icons.CreditCard />
      </Input.Adornment>,
    )

    const sut = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-input-adornment customClass')
    expect(sut).toHaveAttribute('data-side', 'right')
  })
})

describe('<Input.AdornmentWrapper />', () => {
  it('should render AdornmentWrapper component with input pattern and left adornment', () => {
    const leftAdornmentProp = (
      <Input.Adornment>
        <Icons.CreditCard />
      </Input.Adornment>
    )

    const { getByTestId } = render(
      <Input.AdornmentWrapper leftAdornment={leftAdornmentProp}>
        <Input.Pattern
          format="(##) ####-####"
          mask="_"
          colorScheme="primary"
          size="medium"
          placeholder="Digite aqui..."
          className="rounded-s-none"
        />
      </Input.AdornmentWrapper>,
    )

    const sut = getByTestId('input-pattern-field')
    const sut2 = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut2).toHaveAttribute('data-side', 'left')
  })

  it('should render AdornmentWrapper component with input pattern and right adornment', () => {
    const rightAdornmentProp = (
      <Input.Adornment>
        <Icons.CreditCard />
      </Input.Adornment>
    )

    const { getByTestId } = render(
      <Input.AdornmentWrapper rightAdornment={rightAdornmentProp}>
        <Input.Pattern
          format="(##) ####-####"
          mask="_"
          colorScheme="primary"
          size="medium"
          placeholder="Digite aqui..."
          className="rounded-s-none"
        />
      </Input.AdornmentWrapper>,
    )

    const sut = getByTestId('input-pattern-field')
    const sut2 = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut2).toHaveAttribute('data-side', 'right')
  })

  it('should render password input correctly', () => {
    const { getByTestId } = render(<Input.Password />)

    const sut = getByTestId('input-adornment')
    const sut2 = getByTestId('input-adornment-wrapper')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut).toHaveTextContent('Eye Hidden Icon')
  })

  it('should render password input with error', () => {
    const { getByTestId } = render(<Input.Password error={true} />)

    const sut = getByTestId('input-adornment')
    const sut2 = getByTestId('input-adornment-wrapper')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut).toHaveClass('cm-input-adornment border-none bg-transparent')
    expect(sut2).toHaveClass('cm-input-password')
    expect(sut2).toHaveAttribute('data-error', 'true')
  })

  it('should render password input when disabled', () => {
    const { getByTestId } = render(<Input.Password disabled />)

    const sut = getByTestId('input-adornment-wrapper')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveClass('cm-input-password')
    expect(sut).toHaveAttribute('data-disabled', 'true')
  })

  it('should render input password correctly when there is a text error', () => {
    const { getByTestId } = render(<Input.Password name="error" textError="isError" />)

    const sut = getByTestId('error-field')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('isError')
  })

  it('should render input password correctly when there is a text error', () => {
    const { getByTestId } = render(<Input.Password InitialHidePassword={false} />)

    const sut = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut).toHaveTextContent('Eye Visible Icon')
  })
})
