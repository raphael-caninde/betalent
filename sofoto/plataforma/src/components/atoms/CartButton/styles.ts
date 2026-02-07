'use client'

import { theme } from '@/styles/theme'
import styled from 'styled-components'

export const SpanCartItems = styled.span`
	position: absolute;
	top: -18px;
	right: -5px;
	color: white;
	border-radius: 50%;
	width: 18px;
	height: 18px;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 11px;
	background: ${theme.colors.tertiary5};
`

export const Container = styled.span`
	position: relative;
	width: 29px;
`
