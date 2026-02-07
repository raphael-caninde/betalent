'use client'

import { Container, Icon } from '@/components/atoms'
import { theme } from '@/styles/theme'

import styled from 'styled-components'

export const StyledSection = styled.div`
	background: ${theme.colors.background};
`

export const StyledContainer = styled(Container)`
	display: flex;
	align-items: center;
	gap: 7px;
`
export const Text = styled.span<{ bold?: boolean }>`
	background: ${theme.colors.background};
	font-size: 12px;
	font-weight: ${({ bold }) => (bold ? '700' : '400')};
	color: ${theme.colors.primary10};
`
export const ArrowRight = styled(Icon)`
	transform: rotate(90deg);
`
