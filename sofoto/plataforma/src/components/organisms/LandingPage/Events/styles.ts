'use client'

import { Container } from '@/components/atoms'
import { theme } from '@/styles/theme'

import styled from 'styled-components'

export const StyledSection = styled.section`
	display: flex;
	flex-direction: column;
	justify-content: flex-end;
	margin-bottom: 30px;
	padding-bottom: 78px;

	background: ${theme.colors.background};
`

export const StyledContainer = styled(Container)`
	height: auto;
	min-height: 100vh;

	padding-top: 44px;

	@media (max-width: 1100px) {
		flex-direction: column;
		align-items: center;
	}
`

export const TitleEvent = styled.h3`
	font-size: 40px;
	font-style: normal;
	font-weight: 700;
	line-height: 39.2px;

	@media (max-width: 680px) {
		font-size: 20px;
		font-style: normal;
		font-weight: 700;
		line-height: 26px;
	}
`

export const ContainerInputs = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 16px;

	@media (max-width: 1100px) {
		flex-direction: column;
		gap: 20px;
	}

	@media (max-width: 680px) {
		margin-top: 0px;
	}
`

export const StyleSelect = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: flex-end;

	width: 310px;
	@media (max-width: 1100px) {
		width: 100%;
	}
`

export const StyleSearch = styled.div`
	width: 100%;
	max-width: 505px;
	height: fit-content;

	@media (max-width: 1100px) {
		max-width: 100%;
	}
`
export const EventsContainer = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 32px 32px;
	margin-top: 32px;
	justify-content: center;

	@media (max-width: 680px) {
		justify-content: center;
		gap: 20px;
	}
`
export const ContainerClearInput = styled.div`
	display: flex;
	flex-direction: row;
	gap: 10px;
	justify-content: flex-end;
	margin-top: 16px;
`

export const ButtonClear = styled.button`
	border: none;
	background: transparent;
	font-style: normal;
	font-weight: 400;
	font-size: 16px;
	line-height: 21px;

	text-decoration-line: underline;
	cursor: pointer;

	color: ${theme.colors.tertiary};
`
