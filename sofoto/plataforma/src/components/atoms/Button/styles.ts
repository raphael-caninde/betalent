'use client'

import { theme } from '@/styles/theme'
import styled, { css } from 'styled-components'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	green?: boolean
}

export const Button = styled.button<ButtonProps>`
	position: relative;
	padding: 8px;
	gap: 8px;
	letter-spacing: 0.01em;
	line-height: 26px;
	cursor: pointer;
	text-decoration: none;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 100%;
	border: none;
	border-radius: 100px;
	/* box-shadow: 17px 100px 40px rgba(0, 0, 0, 0.01),
		10px 56px 34px rgba(0, 0, 0, 0.05), 4px 25px 25px rgba(0, 0, 0, 0.09),
		1px 6px 14px rgba(0, 0, 0, 0.1), 0px 0px 0px rgba(0, 0, 0, 0.1); */

	background-color: ${theme.colors.primary5};
	color: ${theme.colors.secondary};
	font-size: 18px;

	transition: all 300ms;

	&:hover {
		background-color: ${theme.colors.secondary40};
	}

	&:disabled {
		background: ${theme.colors.secondary7};
		cursor: not-allowed;

		&:hover {
			background-color: ${theme.colors.secondary7};
		}
	}

	${(props) =>
		props.green &&
		css`
			background: #219653;
			border-radius: 42px;
			font-weight: 500;
			font-size: 20px;
			line-height: 19px;
			color: #fdfdfd;
			padding: 16.5px 18px;

			&:hover {
				background-color: ${theme.colors.green2};
			}
		`}
`
