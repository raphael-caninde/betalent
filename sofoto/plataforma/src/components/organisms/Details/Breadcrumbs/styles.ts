'use client'

import { Container, Icon } from '@/components/atoms'
import { theme } from '@/styles/theme'
import Link from 'next/link'
import styled from 'styled-components'

export const StyledSection = styled.div`
	background: #f5f5f5;
`

export const StyledContainer = styled(Container)`
	display: flex;
	align-items: center;
	overflow-x: hidden;

	height: 87px;

	/* margin-bottom: 30px; */
	display: flex;
	align-items: center;
	/* justify-content: center; */

	@media (max-width: 680px) {
		display: none;
	}
`

export const LinkReturn = styled.button`
	color: ${theme.colors.primary5};

	display: flex;
	align-items: center;
	gap: 4px;

	font-weight: 700;
	font-size: 16px;
	line-height: 20px;
	border: none;
	background: transparent;
	cursor: pointer;
`
export const LinkBreadcrumbs = styled.span`
	color: ${theme.colors.primary8};

	font-weight: 400;
	font-size: 16px;
	line-height: 21px;
	cursor: pointer;

	span {
		font-weight: 500;
	}
`
export const ArrowLeft = styled(Icon)`
	transform: rotate(90deg);
`
export const ArrowRight = styled(Icon)`
	transform: rotate(90deg);
`
export const Wrapper = styled.div`
	display: flex;
	justify-content: center;
	margin-left: 40px;
	gap: 16px;
`

export const StyledContainerMobile = styled(Container)`
	display: none;

	@media (max-width: 680px) {
		display: flex;
		align-items: center;
		overflow-x: hidden;

		min-height: 67px;

		/* margin-bottom: 30px; */
		display: flex;
		align-items: center;
		/* justify-content: center; */
	}
`
