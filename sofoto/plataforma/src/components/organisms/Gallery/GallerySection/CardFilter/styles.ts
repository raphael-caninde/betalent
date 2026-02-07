'use client'

import { Container, Icon } from '@/components/atoms'
import { theme } from '@/styles/theme'

import styled from 'styled-components'

export const StyledSection = styled(Container)`
	background: ${theme.colors.secondary};
	max-width: 351px;
	border-radius: 12px;
`
export const Filters = styled.div`
	display: flex;
	padding: 16px;
	gap: 8px;
	min-height: 57px;
	flex-wrap: wrap;
`
export const Tag = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	background-color: ${theme.colors.neutral40};
	padding: 4.5px 12px;
	border-radius: 12px;
`
export const TagText = styled.span`
	font-size: 12px;
	color: ${theme.colors.primary2};
	font-family: var(--font-roboto-mono);
`
export const Dismiss = styled(Icon)`
	cursor: pointer;
`

export const Line = styled.div`
	background-color: ${theme.colors.secondary7};
	height: 1px;
`
export const View = styled.div`
	display: flex;
	padding: 16px;
	justify-content: space-between;
`
export const IconText = styled.div`
	display: flex;
	align-items: center;
	gap: 8px;
	cursor: pointer;
`
export const Text = styled.span`
	font-size: 14px;
	font-weight: 600;
`
