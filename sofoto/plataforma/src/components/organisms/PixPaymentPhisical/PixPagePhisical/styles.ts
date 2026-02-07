'use client'

import Image from 'next/image'
import Link from 'next/link'
import styled from 'styled-components'

import { Button, Container, Icon, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 142px;

	min-height: calc(100vh - 265px);

	@media (max-width: 1024px) {
		padding-bottom: 92px;
	}
`

export const WrapperInfos = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;

	flex-direction: column;

	padding: 35px 32px;

	border-radius: 20px;

	margin-bottom: 40px;

	@media (max-width: 1024px) {
		padding: 16px;
	}
`
export const StatusInfoBox = styled.div`
	display: flex;
	width: 100%;
	justify-content: space-between;
	margin-bottom: 26px;

	@media (max-width: 680px) {
		flex-direction: column;
		gap: 16px;
	}

	div {
		display: flex;
		gap: 30px;
		font-weight: 700;
		font-size: 20px;
		line-height: 26px;

		@media (max-width: 1024px) {
			flex-direction: column;
			gap: 16px;
		}

		span {
			color: ${theme.colors.tertiary};
		}
	}
`

export const Divider = styled.hr`
	border: none;
	border-top: 1px solid ${theme.colors.secondary6};
	margin: 1px;
`

export const InfoPixBox = styled.div`
	display: flex;
	width: 100%;
	justify-content: space-between;

	margin-top: 30px;
	margin-bottom: 68px;

	@media (max-width: 680px) {
		flex-direction: column;
		gap: 16px;
		margin-bottom: 32px;
	}

	div {
		display: flex;
		align-items: center;
		gap: 30px;

		@media (max-width: 1024px) {
			flex-direction: column;
			align-items: flex-start;
			gap: 16px;
		}

		p {
			font-weight: 500;
			font-size: 16px;
			line-height: 20px;
		}

		span {
			font-weight: 700;
			font-size: 20px;
			line-height: 26px;
		}
	}
`

export const Title = styled(Typography.Subtitle)`
	color: ${theme.colors.primary5};
	padding-top: 32px;
	margin-bottom: 32px;

	@media (max-width: 680px) {
		font-weight: 700;
		font-size: 20px;
		line-height: 26px;
	}
`
export const PixWrapper = styled.div`
	display: flex;
	width: 100%;
	height: 100%;
	justify-content: space-evenly;
	align-items: center;

	@media (max-width: 1024px) {
		flex-direction: column;
	}
`

export const PixBox = styled.div`
	width: fit-content;
	height: 100%;
`

export const PixCodeBox = styled.div`
	display: flex;
	flex-direction: column;

	width: 100%;
	height: 100%;

	max-width: 513px;
	flex-wrap: wrap;

	word-wrap: break-word;

	align-items: center;

	p {
		margin-bottom: 32px;
		max-width: 513px;
		font-weight: 400;
		font-size: 16px;
		line-height: 26px;

		@media (max-width: 1024px) {
			max-width: 296px;
			width: 100%;
			margin-bottom: 0px;
			margin-top: 16px;
		}
	}

	button {
		max-width: 225px;
	}
`
export const ButtonDesktop = styled(Button)`
	display: flex;
	@media (max-width: 1024px) {
		display: none;
		max-width: 296px;
		width: 100%;
	}
`
export const ButtonMobile = styled(Button)`
	display: none;
	@media (max-width: 1024px) {
		display: flex;
		max-width: 296px;
		width: 100%;
	}
`

export const DividerVertical = styled.div`
	width: 1px;
	min-width: 1px;
	height: 249px;
	background-color: ${theme.colors.secondary6};
	margin: 1px;

	@media (max-width: 1024px) {
		display: none;
	}
`

export const DividerPix = styled.hr`
	display: none;

	@media (max-width: 1024px) {
		display: flex;
		border: none;
		border-top: 1px solid ${theme.colors.secondary6};
		margin: 1px;
		min-height: 1px;

		width: 100%;

		margin-top: 16px;
		margin-bottom: 16px;
	}
`

export const InstructionsBox = styled.div`
	padding-left: 32px;
	font-weight: 400;
	font-size: 16px;

	line-height: 26px;
	color: #4c4c4c;

	@media (max-width: 1024px) {
		padding-left: 0px;
	}
`
