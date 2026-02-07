import type { LegacyRef } from 'react'
import { forwardRef } from 'react'
import type { FieldValues } from 'react-hook-form'

import { PhoneInput, type PhoneInputProps, type PhoneInputRefType } from 'react-international-phone'
import 'react-international-phone/style.css'

import './styles.css'

type InputProps = PhoneInputProps & {
  id?: string
  label?: string
  error?: FieldValues
}

const InputPhone = forwardRef<PhoneInputProps, InputProps>(({ error, ...props }, ref) => {
  return (
    <div className="flex w-full flex-col gap-3">
      {props.label && (
        <label
          htmlFor={props?.id}
          className="h-[10px] font-inter font-medium text-[#2D2D2D] text-sm leading-[16.8px]"
        >
          {props.label}
        </label>
      )}
      <PhoneInput
        ref={ref as LegacyRef<PhoneInputRefType>}
        defaultCountry="br"
        value={props.value}
        {...props}
        preferredCountries={['br', 'ao', 'us']}
      />
      {error && (
        <p className="font-inter font-medium text-red-800 text-sm leading-[150%]">
          {error.message ? error.message : 'Campo obrigatório'}
        </p>
      )}
    </div>
  )
})

InputPhone.displayName = 'InputPhone'

export default InputPhone
