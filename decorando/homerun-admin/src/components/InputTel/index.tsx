import React from 'react'
import IntlTelInput, { CountryData } from 'react-intl-tel-input'
import 'react-intl-tel-input/dist/main.css'

const styles = {
	input:
		'sm:text-sm sm:leading-5 shadow-3 block w-full sm:text-sm border-gray-300 rounded-md placeholder:text-gray !py-[8.5px]',
	valid: 'border-green',
	error: 'border-red',
}

interface InputTelProps {
	isValid?: boolean
	onBlur?: CallableFunction
	name?: string
	id?: string
	value?: string
	defaultValue?: string
	onChange: (
		isValid: boolean,
		value: string,
		selectedCountryData: CountryData,
		fullNumber: string,
		extension: string
	) => void
}

export default function InputTel({
	isValid,
	onBlur,
	onChange,
	name,
	id,
	value,
	defaultValue,
}: InputTelProps) {
	return (
		<IntlTelInput
			value={value}
			defaultValue={defaultValue}
			inputClassName={`${styles.input} ${(() => {
				if (isValid && isValid !== undefined) {
					return styles.valid
				}
				if (!isValid && isValid !== undefined) {
					return styles.error
				}

				return ''
			})()}`}
			format
			preferredCountries={['br']}
			onPhoneNumberBlur={(valid, value_, selected, full, ext, event) =>
				onBlur && onBlur(event)
			}
			onPhoneNumberChange={onChange}
			fieldId={id}
			fieldName={name}
		/>
	)
}
