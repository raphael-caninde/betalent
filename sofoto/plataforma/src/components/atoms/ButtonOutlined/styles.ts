'use client'

import { theme } from '@/styles/theme'
import styled, { css } from 'styled-components'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	green?: boolean
}

export const ButtonOutlined = styled.button<ButtonProps>`
	width: 100%;
	border: 1px solid #262120;
	border-radius: 42px;
	background: transparent;
	height: 52px;

	padding: 12.25px 16px;

	color: ${theme.colors.primary5};
	text-align: center;
	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 19.2px;

	cursor: pointer;

	&:hover {
		background: #f1f1f1;
	}

	&:disabled {
		background: ${theme.colors.secondary7};
		cursor: not-allowed;

		&:hover {
			background-color: ${theme.colors.secondary7};
		}
	}
`
