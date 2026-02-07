import React, { InputHTMLAttributes, ChangeEvent, ReactNode } from 'react'
import InputMask from 'react-input-mask'
import { FieldError } from 'react-hook-form'
import * as S from './styles'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	name?: string
	height?: string
	width?: string
	placeholder?: string
	searchInput?: boolean
	error?: FieldError
	disabled?: boolean
	errorText?: boolean
	mask?: string
  errorDescription?: string
}

export default function Input({
	name,
	width,
	height,
	placeholder,
	error,
	errorText = false,
	searchInput = false,
	disabled,
	mask,
  errorDescription,
	...props
}: InputProps) {
	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		if (props.onChange) {
			props.onChange(e)
		}
	}

	return (
		<S.Wrapper>
			{mask ? (
				<S.InputMaskStyle
					mask={mask}
					value={props.value}
					onChange={handleChange}
					searchInput={searchInput}
					error={error}
					placeholder={placeholder}
					disabled={disabled}
					{...props}
				/>
			) : (
				<S.Input
					searchInput={searchInput}
					error={error}
					placeholder={placeholder}
					disabled={disabled}
					{...props}
				/>
			)}
			{name ? <S.StyledIcon name={name} height={height} width={width} /> : ''}
	    {error && errorDescription && (
				<S.ErrorText>{errorDescription}</S.ErrorText>
			)}
			{error && errorText && !errorDescription && (
				<S.ErrorText>Este campo é obrigatório!</S.ErrorText>
			)}
		</S.Wrapper>
	)
}
