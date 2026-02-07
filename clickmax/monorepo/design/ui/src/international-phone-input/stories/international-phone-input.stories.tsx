import type { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import {
  InternationalPhoneInput,
  type SelectInputPhoneProps,
} from '../international-phone-input-standalone'

const meta: Meta = {
  title: 'Components/PhoneInput',
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
}

type CountryCode = SelectInputPhoneProps['country']
type E164Number = SelectInputPhoneProps['selectedItem']

export function BasePhoneInput(): React.JSX.Element {
  const [country, setCountry] = useState<CountryCode>('BR')
  const [selectedItem, setSelectedItem] = useState<E164Number>(undefined)

  return (
    <div className="h-[400px] w-[420px] bg-gray-300 p-6">
      <InternationalPhoneInput
        setCountry={setCountry}
        setSelectedItem={setSelectedItem}
        country={country}
        selectedItem={selectedItem}
        onErrorChange={console.error}
      />
    </div>
  )
}

export const Assembled: StoryObj<typeof InternationalPhoneInput> = {
  render: () => <BasePhoneInput />,
}

export default meta
