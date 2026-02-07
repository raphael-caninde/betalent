import { useState } from 'react'
import { vitest } from 'vitest'
import { applyTailwind, fireEvent, render } from '../../../test/functions'
import type { SelectInputPhoneProps } from '..'
import { InternationalPhoneInput } from '..'

beforeAll(() => {
  applyTailwind()
})

type CountryCode = SelectInputPhoneProps['country']
type E164Number = SelectInputPhoneProps['selectedItem']

describe('<InternationalPhoneInput />', () => {
  it('should render InternationalPhoneInput correctly', () => {
    let country: CountryCode | ((prevState: CountryCode) => CountryCode) = 'BR'
    let selectedItem: E164Number | ((prevState: E164Number) => E164Number) = undefined

    const setCountry = (
      newCountry: CountryCode | ((prevState: CountryCode) => CountryCode),
    ): void => {
      country = newCountry
    }

    const setSelectedItem = (
      newItem: E164Number | ((prevState: E164Number) => E164Number),
    ): void => {
      selectedItem = newItem
    }

    const { getByTestId, getByAltText } = render(
      <InternationalPhoneInput
        setCountry={setCountry}
        setSelectedItem={setSelectedItem}
        country={country}
        selectedItem={selectedItem}
        inputClassName="inputClassName"
        wrapperClassName="wrapperClassName"
      />,
    )

    const sut = getByTestId('international-phone-input')
    const sut2 = getByTestId('select-button')
    const sut3 = getByTestId('input-adornment')
    const sut4 = getByAltText('BR')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut3).toBeInTheDocument()
    expect(sut4).toBeInTheDocument()

    expect(sut).toHaveClass(
      'cm-input cm-input-medium cm-input-solid-primary cm-input rounded-s-none inputClassName',
    )
    expect(sut2).toHaveClass(
      'cm-select-button hover:border-primary-300 border transition-colors items-center justify-center border-none py-0 pl-0 pr-3',
    )
    expect(sut3).toHaveClass('cm-international-phone-input-adornment')
  })

  it('should render InternationalPhoneInput correctly and update the country and selected item when input changes', () => {
    const onErrorChange = vitest.fn()

    let country: CountryCode | ((prevState: CountryCode) => CountryCode) = 'BR'
    let selectedItem: E164Number | ((prevState: E164Number) => E164Number) = undefined

    const setCountry = (
      newCountry: CountryCode | ((prevState: CountryCode) => CountryCode),
    ): void => {
      country = newCountry
    }

    const setSelectedItem = (
      newItem: E164Number | ((prevState: E164Number) => E164Number),
    ): void => {
      selectedItem = newItem
    }

    const { getByTestId, getByText } = render(
      <InternationalPhoneInput
        setCountry={setCountry}
        setSelectedItem={setSelectedItem}
        country={country}
        selectedItem={selectedItem}
        onErrorChange={onErrorChange}
      />,
    )

    const sut = getByTestId('international-phone-input')
    const sut2 = getByTestId('select-button')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()

    fireEvent.click(sut2)

    expect(getByTestId('select-item-0')).toHaveAttribute('data-state', 'unselected')
    expect(getByTestId('select-item-1')).toHaveAttribute('data-state', 'unselected')

    expect(getByText('Ilha de Ascensão')).toBeInTheDocument()
    expect(getByText('Andora')).toBeInTheDocument()
    expect(getByText('Emirados Árabes Unidos')).toBeInTheDocument()
    expect(getByText('Brasil')).toBeInTheDocument()

    fireEvent.click(getByText('Brasil'))

    expect(country).toEqual('BR')

    fireEvent.click(sut2)

    expect(getByTestId('select-list')).toHaveClass('cm-select-list bg-white')
    expect(getByTestId('select-item-0')).toHaveClass('cm-international-phone-input-item')

    expect(getByTestId('select-item-30')).toHaveAttribute('data-state', 'selected')
    expect(getByTestId('select-item-1')).toHaveAttribute('data-state', 'unselected')
    expect(onErrorChange).not.toHaveBeenCalled()

    fireEvent.change(sut, { target: { value: '4430317777' } })
    expect(selectedItem).toEqual('+554430317777')
    expect(sut).toHaveDisplayValue('+55 44 3031 7777')

    expect(onErrorChange).toHaveBeenCalled()
  })

  it('should render InternationalPhoneInput with error', () => {
    let country: CountryCode | ((prevState: CountryCode) => CountryCode) = 'BR'
    let selectedItem: E164Number | ((prevState: E164Number) => E164Number) = undefined

    const setCountry = (
      newCountry: CountryCode | ((prevState: CountryCode) => CountryCode),
    ): void => {
      country = newCountry
    }

    const setSelectedItem = (
      newItem: E164Number | ((prevState: E164Number) => E164Number),
    ): void => {
      selectedItem = newItem
    }

    const { getByTestId } = render(
      <InternationalPhoneInput
        setCountry={setCountry}
        setSelectedItem={setSelectedItem}
        country={country}
        selectedItem={selectedItem}
        hasError={true}
        onErrorChange={() => {
          undefined
        }}
      />,
    )

    const sut = getByTestId('international-phone-input')
    const sut2 = getByTestId('select-button')
    const sut3 = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut3).toBeInTheDocument()

    expect(sut).toHaveClass(
      'cm-input cm-input-medium cm-input-solid-primary cm-input cm-input-error rounded-s-none',
    )
    expect(sut2).toHaveClass(
      'cm-select-button hover:border-primary-300 border transition-colors items-center justify-center border-none py-0 pl-0 pr-3',
    )
    expect(sut3).toHaveClass('cm-international-phone-input-adornment')
  })

  it('should render InternationalPhoneInput and call the error function', () => {
    const onErrorChange = vitest.fn()

    let country: CountryCode | ((prevState: CountryCode) => CountryCode) = 'BR'
    let selectedItem: E164Number | ((prevState: E164Number) => E164Number) = undefined

    const setCountry = (
      newCountry: CountryCode | ((prevState: CountryCode) => CountryCode),
    ): void => {
      country = newCountry
    }

    const setSelectedItem = (
      newItem: E164Number | ((prevState: E164Number) => E164Number),
    ): void => {
      selectedItem = newItem
    }

    const { getByTestId, getByText } = render(
      <InternationalPhoneInput
        setCountry={setCountry}
        setSelectedItem={setSelectedItem}
        country={country}
        selectedItem={selectedItem}
        onErrorChange={onErrorChange}
      />,
    )

    const sut = getByTestId('international-phone-input')
    const sut2 = getByTestId('select-button')
    const sut3 = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut3).toBeInTheDocument()

    expect(sut).toHaveClass(
      'cm-input cm-input-medium cm-input-solid-primary cm-input rounded-s-none',
    )
    expect(sut2).toHaveClass(
      'cm-select-button hover:border-primary-300 border transition-colors items-center justify-center border-none py-0 pl-0 pr-3',
    )
    expect(sut3).toHaveClass('cm-international-phone-input-adornment')

    expect(onErrorChange).not.toHaveBeenCalled()

    fireEvent.click(sut2)

    fireEvent.click(getByText('Brasil'))

    expect(country).toEqual('BR')

    fireEvent.change(sut, { target: { value: '123456789101112131415' } })

    expect(selectedItem).toEqual('+55123456789101112131415')
    expect(sut).toHaveDisplayValue('+55 123456789101112131415')

    expect(onErrorChange).toHaveBeenCalled()
  })

  it('should change selectItem and return error validation using react hooks', () => {
    let error = false
    const _onError = (newError: boolean): void => {
      error = newError
    }

    const _onErrorChange = vitest.fn()

    const TestComponent = (): JSX.Element => {
      const [country, setCountry] = useState<CountryCode>('BR')
      const [selectedItem, setSelectedItem] = useState<E164Number>(undefined)

      return (
        <InternationalPhoneInput
          setCountry={setCountry}
          setSelectedItem={setSelectedItem}
          country={country}
          selectedItem={selectedItem}
          onErrorChange={() => {
            _onError
            _onErrorChange
          }}
        />
      )
    }

    const { getByTestId, getByText } = render(<TestComponent />)

    const sut = getByTestId('international-phone-input')
    const sut2 = getByTestId('select-button')
    const sut3 = getByTestId('input-adornment')

    expect(sut).toBeInTheDocument()
    expect(sut2).toBeInTheDocument()
    expect(sut3).toBeInTheDocument()

    expect(sut).toHaveClass(
      'cm-input cm-input-medium cm-input-solid-primary cm-input rounded-s-none',
    )
    expect(sut2).toHaveClass(
      'cm-select-button hover:border-primary-300 border transition-colors items-center justify-center border-none py-0 pl-0 pr-3',
    )
    expect(sut3).toHaveClass('cm-international-phone-input-adornment')

    fireEvent.change(sut, { target: { value: undefined } })

    fireEvent.click(sut2)

    fireEvent.click(getByText('Brasil'))

    fireEvent.change(sut, { target: { value: '123456789101112131415' } })

    expect(sut).toHaveDisplayValue('+55 123456789101112131415')
    expect(error).toEqual(false)

    expect(sut).toHaveClass(
      'cm-input cm-input-medium cm-input-solid-primary cm-input cm-input-error rounded-s-none',
    )

    fireEvent.change(sut, { target: { value: null } })
    expect(error).toEqual(false)
  })
})
