'use client'

import { Typography, Container } from '@/components/atoms'
import { theme } from '@/styles/theme'
import styled from 'styled-components'

import bgFaq from '../../../../public/images/Faq/faq-bg.png'

export const StyledSection = styled.section`
	overflow-x: hidden;

	height: 290px;

	background-image: url(${bgFaq.src});
	background-size: cover;
	background-position: center;

	@media (max-width: 680px) {
		height: 250px;
	}
`

export const StyledContainer = styled(Container)`
	display: flex;
	width: 100%;
	height: 100%;

	flex-direction: column;
	align-items: center;
	justify-content: center;
	text-align: center;
`

export const Title = styled(Typography.Title)`
	/* color: ${theme.colors.primary2}; */

	@media (max-width: 680px) {
		font-weight: 700;
		font-size: 40px;
		line-height: 39px;
		max-width: 336px;
	}
`

export const SearchContainer = styled.div`
	margin-top: 32px;
	width: 100%;
	max-width: 646px;

	@media (max-width: 1100px) {
		padding: 0px 24px;
	}
`

export const SectionAccordion = styled.section`
	width: 100%;
	padding: 40px 0px;
	background-color: #fafafa;
	padding-bottom: 244px;
`

export const ContainerAccodion = styled.div`
	display: flex;
	flex-direction: column;
	gap: 32px;

	max-width: 1077px;
	margin: auto;

	@media (max-width: 1100px) {
		padding: 0px 24px;
	}
`
