import type { UseSelectStateChange } from 'downshift'
import type { Dispatch, FC, SetStateAction } from 'react'
import type { Country as CountryCode, Value as E164Number } from 'react-phone-number-input'
import { getCountries, getCountryCallingCode, isValidPhoneNumber } from 'react-phone-number-input'
import PhoneInput from 'react-phone-number-input/input'
import ptbr from 'react-phone-number-input/locale/pt-BR.json'
import { cn } from '../cn'
import { getImageCountryUrl } from '../get-image-country-url'
import { Icons } from '../icons'
import { Adornment, AdornmentWrapper, Field } from '../input/input'
import { Select } from '../select'

interface Item {
  id: string | number
  value: string
}

export interface CountrySelectProps {
  value: string
  onChange: (changes: UseSelectStateChange<Item>) => void
  labels: Record<string, string>
  items: Item[]
  initialSelectedItem: Item
}

const CountrySelect: FC<CountrySelectProps> = ({ onChange, items, labels, ...props }) => (
  <Select.Root items={items} onSelectedItemChange={onChange} {...props}>
    <Select.Button
      className="items-center justify-center border-none py-0 pr-3 pl-0"
      placeholder={'Selecione'}
    >
      {({ selectedItem, isOpen }) => (
        <>
          <div className="flex w-[24px] items-center truncate">
            {selectedItem && (
              <img
                alt={selectedItem.value}
                src={getImageCountryUrl(selectedItem.value)}
                width="24px"
                height="17px"
              />
            )}
          </div>
          {isOpen ? (
            <Icons.UpArrow className="stroke-gray-400" />
          ) : (
            <Icons.ArrowDown className="stroke-gray-400" />
          )}
        </>
      )}
    </Select.Button>
    <Select.List className="top-16 left-0 min-h-[280px] rounded-2xl border bg-white px-0 pb-0">
      {({ highlightedIndex, getItemProps, selectedItem }) =>
        items.map((item, index) => {
          return (
            <li
              className="cm-international-phone-input-item"
              value={item.value}
              key={item.id}
              data-cm-component={`select-item-${index}`}
              data-state={highlightedIndex === index ? 'selected' : 'unselected'}
              {...getItemProps({
                item: { id: item.id, value: item.value },
                index,
              })}
            >
              <div className="flex gap-x-6 truncate">
                <img
                  alt={item.value}
                  src={getImageCountryUrl(item.value)}
                  width="24px"
                  height="17px"
                />
                <p className="font-manrope font-semibold text-base">{labels[item.value]}</p>
                <p className="font-manrope font-semibold text-base text-gray-500">
                  +{getCountryCallingCode(item.value as CountryCode)}
                </p>
              </div>
              {index === selectedItem?.id && (
                <Icons.CheckCircle width="18px" height="18px" className="fill-primary-500" />
              )}
            </li>
          )
        })
      }
    </Select.List>
  </Select.Root>
)

export interface SelectInputPhoneProps {
  country: CountryCode
  setCountry: Dispatch<SetStateAction<CountryCode>>
  selectedItem: E164Number | undefined
  setSelectedItem: Dispatch<SetStateAction<E164Number | undefined>>
  hasError?: boolean
  wrapperClassName?: string
  inputClassName?: string
}

export function InternationalPhoneInput({
  setCountry,
  setSelectedItem,
  country,
  selectedItem,
  onErrorChange,
  hasError,
  wrapperClassName,
  inputClassName,
}: SelectInputPhoneProps & {
  onErrorChange?: (error: boolean) => void
}): JSX.Element {
  const items: Item[] = Object.entries(getCountries()).map(([index, value]) => ({
    id: Number(index),
    value,
  }))

  const handlePhoneInputChange = (value?: E164Number | undefined): void => {
    setSelectedItem(value)
    const error = value ? !isValidPhoneNumber(value) : false

    onErrorChange?.(error)
  }

  const CountrySelectAdornment = (
    <Adornment className="cm-international-phone-input-adornment">
      <CountrySelect
        data-cm-component="select-country"
        labels={ptbr}
        value={country}
        onChange={(event) => {
          setCountry(event.selectedItem?.value as CountryCode)
        }}
        items={items}
        initialSelectedItem={{ id: '30', value: 'BR' }}
      />
    </Adornment>
  )

  return (
    <div className="relative flex w-full">
      <AdornmentWrapper className={wrapperClassName} leftAdornment={CountrySelectAdornment}>
        <PhoneInput
          data-cm-component="international-phone-input"
          international
          className={cn('rounded-s-none', inputClassName)}
          withCountryCallingCode
          defaultCountry="BR"
          country={country}
          value={selectedItem}
          onChange={handlePhoneInputChange}
          inputComponent={Field}
          error={(selectedItem && !isValidPhoneNumber(selectedItem)) || hasError}
        />
      </AdornmentWrapper>
    </div>
  )
}
