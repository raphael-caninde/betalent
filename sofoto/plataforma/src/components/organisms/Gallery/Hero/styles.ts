'use client'

import { Typography, Container } from '@/components/atoms'
import { theme } from '@/styles/theme'
import styled from 'styled-components'

export const StyledSection = styled.section`
	overflow-x: hidden;
	height: 218px;
	background: ${theme.colors.background};

	@media (max-width: 680px) {
		height: 92px;
	}
	@media (max-width: 1100px) {
		display: none;
	}
`

export const StyledContainer = styled(Container)`
	display: flex;
	width: 100%;
	height: 100%;

	align-items: center;
	justify-content: center;
	text-align: center;
`

export const Title = styled(Typography.Title)`
	color: ${theme.colors.primary15};
	display: block;
	@media (max-width: 680px) {
		display: none;
	}
`

export const TitleMobile = styled(Typography.Title)`
	color: ${theme.colors.primary15};
	display: none;

	@media (max-width: 680px) {
		display: block;
		font-size: 32px;
		font-style: normal;
		font-weight: 700;
		line-height: 44px;
	}
`
