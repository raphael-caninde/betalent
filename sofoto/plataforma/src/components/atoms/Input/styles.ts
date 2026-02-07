'use client'

import styled, { css } from 'styled-components'
import { FieldError } from 'react-hook-form'
import InputMask from 'react-input-mask'

import Icon from '../Icon'
import { theme } from '@/styles/theme'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
	searchInput?: boolean
	error?: FieldError
}

export const Wrapper = styled.div`
	position: relative;
	width: 100%;
`
export const Label = styled.p`
	font-weight: 500;
	font-size: 16px;
	line-height: 19px;

	color: #333333;
`

export const StyledIcon = styled(Icon)`
	position: absolute;
	right: 0px;
	top: calc(50% - 12px);
	right: 17px;
`

export const Input = styled.input<InputProps>`
	padding: 15px 46px 15px 18px;
	display: flex;
	width: 100%;

	font-size: 16px;

	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;

	background: #fdfdfd;
	border: 1px solid #dfdede;
	border-radius: 12px;

	&::placeholder {
		color: #86898b;
		font-size: 16px;
		line-height: 19px;
		letter-spacing: 0.05em;
	}

	&:focus {
		border-color: #0a0909;
		outline: none;
	}

	${(props) =>
		props.disabled
			? css`
					color: #dfdede;
					cursor: not-allowed;
			  `
			: css``}

	${(props) =>
		props.error &&
		css`
			border: 1px solid red;
		`}

	${(props) =>
		props.searchInput &&
		css`
			position: relative;

			height: 52px;
			padding: 13px 46px 13px 18px;

			background: #ffffff;
			font-size: 14px;
			color: #1b1817;
			line-height: 20px;
			border: 1px solid #dfdede;

			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;

			max-height: 52px;
			border-radius: 42px;

			&::placeholder {
				color: #86898b;
				font-size: 14px;
				line-height: 20px;
				letter-spacing: 0.05em;

				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}
		`}
`

export const InputMaskStyle = styled(InputMask)<InputProps>`
	padding: 15px 46px 15px 18px;
	display: flex;
	width: 100%;

	font-size: 16px;

	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;

	background: #fdfdfd;
	border: 1px solid #dfdede;
	border-radius: 12px;

	&::placeholder {
		color: #86898b;
		font-size: 16px;
		line-height: 19px;
		letter-spacing: 0.05em;
	}

	&:focus {
		border-color: #0a0909;
		outline: none;
	}

	${(props) =>
		props.disabled
			? css`
					color: #dfdede;
					cursor: not-allowed;
			  `
			: css``}

	${(props) =>
		props.error &&
		css`
			border: 1px solid red;
		`}

	${(props) =>
		props.searchInput &&
		css`
			position: relative;

			height: 52px;
			padding: 13px 46px 13px 18px;

			background: #ffffff;
			font-size: 14px;
			color: #1b1817;
			line-height: 20px;
			border: 1px solid #dfdede;

			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;

			max-height: 52px;
			border-radius: 42px;

			&::placeholder {
				color: #86898b;
				font-size: 14px;
				line-height: 20px;
				letter-spacing: 0.05em;

				overflow: hidden;
				text-overflow: ellipsis;
				white-space: nowrap;
			}
		`}
`

export const ErrorText = styled.span`
	color: ${theme.colors.tertiary5};
	padding: 0px 16px;

	font-size: 14px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;
	letter-spacing: 0.7px;
	position: absolute;
`
