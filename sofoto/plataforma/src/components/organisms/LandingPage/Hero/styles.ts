'use client'

import { Container } from '@/components/atoms'
import { theme } from '@/styles/theme'

import styled from 'styled-components'

interface StyledSectionProps {
	backgroundImage: string
}

export const StyledSection = styled.section<StyledSectionProps>`
	position: relative;
	display: flex;
	flex-direction: column;
	justify-content: flex-end;

	height: 580px;
	padding-bottom: 80px;
	background: linear-gradient(91deg, #000 4%, rgba(217, 217, 217, 0) 76%),
		url(${(props) => props.backgroundImage});
	background-repeat: no-repeat;
	background-size: cover;
	z-index: 10;

	@media (max-width: 680px) {
		padding-bottom: 57px;
		height: 263px;
	}
`

export const StyledContainer = styled(Container)`
	display: flex;

	@media (max-width: 1100px) {
		flex-direction: column;
		align-items: center;
	}

	@media (max-width: 680px) {
		align-items: start;
	}
`

export const StyledContainerTitle = styled.div`
	display: flex;
	flex-direction: column;
	gap: 40px;

	h1 {
		font-size: 44px;
		font-style: normal;
		font-weight: 700;
		line-height: 120%;
		color: ${theme.colors.secondary};
	}

	h2 {
		font-size: 40px;
		font-style: normal;
		font-weight: 300;
		line-height: 120%;
		color: ${theme.colors.secondary};
	}

	@media (max-width: 680px) {
		h1 {
			font-size: 28px;
			font-style: normal;
			font-weight: 600;
			line-height: 32px;
		}
		h2 {
			font-size: 24px;
			font-style: normal;
			font-weight: 400;
			line-height: 40px;
		}
	}
`
