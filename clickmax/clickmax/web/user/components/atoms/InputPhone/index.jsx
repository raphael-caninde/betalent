import { InternationalPhoneInput } from '@clickmax/ui'
import { useState } from 'react'

// const fmtPhone = val => val?.replace(/\D/g, '').slice(0, 13)

export function InputPhone ({
  value,
  onChange,
  error,
}) {
  const [country, setCountry] = useState('BR')
  const _onChange = v => onChange?.(v)

  return <InternationalPhoneInput
    country={country}
    setCountry={setCountry}
    selectedItem={value}
    setSelectedItem={_onChange}
    wrapperClassName='w-full'
    hasError={error}
  />
}
