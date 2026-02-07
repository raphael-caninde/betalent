'use client'

import { Container, Button, DefaultLink } from '@/components/atoms'
import { theme } from '@/styles/theme'
import styled from 'styled-components'

import bgImage from '../../../../public/images/Home/bg.png'
import Image from 'next/image'

export const StyledSection = styled.section`
	background: ${theme.colors.secondary};
	min-height: calc(100vh - 54px);
	background-image: url(${bgImage.src});
	background-size: 350px 586px;
	background-position: 80% 0px;
	background-repeat: no-repeat;

	display: flex;
	flex-direction: column;
	align-items: center;
	position: relative;

	max-width: 1444px;
	margin: 0 auto;
	margin-bottom: 141px;

	@media (max-width: 1080px) {
		background-image: none;
	}
`
export const IlustratorImage = styled(Image)`
	position: absolute;
	right: 47px;
	top: 80px;

	@media (max-width: 1080px) {
		display: none;
	}
`

export const BgItems1 = styled.img`
	position: absolute;
	right: 0px;
	bottom: -15px;

	@media (max-width: 680px) {
		left: 0px;
		right: auto;
		bottom: 80px;

		width: 71px;
		height: 57px;
	}
`

export const BgItems2 = styled.img`
	position: absolute;
	left: -53px;
	top: 60%;

	@media (max-width: 680px) {
		left: auto;
		right: 0px;

		width: 71px;
		height: 57px;
	}
`

export const BgItems3 = styled.img`
	display: none;
	position: absolute;
	right: 0px;
	top: 156px;

	@media (max-width: 680px) {
		display: block;
	}
`

export const CustomLink = styled(DefaultLink)`
	position: absolute;
	top: 20px;

	.logo2 {
		display: none;
	}

	@media (max-width: 680px) {
		top: 16px;
		.logo1 {
			display: none;
		}
		.logo2 {
			display: block;
		}
	}
`
export const ButtomLink = styled(DefaultLink)`
	width: 100%;
`

export const Title = styled.h1`
	max-width: 516px;

	font-size: 48px;
	font-style: normal;
	font-weight: 300;
	line-height: 157%;
	color: ${theme.colors.gray3};

	strong {
		font-weight: 700;
	}

	@media (max-width: 776px) {
		text-align: start;
		font-size: 32px;
		line-height: 50px;
	}
`
export const Wrapper = styled.div`
	display: flex;
	flex-direction: column;
	margin-top: 156px;

	@media (max-width: 680px) {
		margin-top: 93px;
	}
`

export const ButtonWrapper = styled.div`
	margin-top: 87px;

	width: 100%;
	max-width: 786px;

	@media (max-width: 960px) {
		flex-direction: column;
		margin-top: 40px;
		max-width: 327px;
		width: 100%;
	}

	@media (max-width: 680px) {
		margin-top: 32px;
	}
`

export const ButtonBuy = styled(Button)`
	display: flex;
	width: 100%;
	max-width: 349px;
	height: 49.182px;
	padding: 14px 32px;
	justify-content: center;
	align-items: center;
	gap: 16px;
	flex-shrink: 0;

	background-color: ${theme.colors.tertiary2};

	text-align: center;
	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 19.2px;

	&:hover {
		background-color: ${theme.colors.tertiary};
	}
`

export const PartnerSection = styled.section`
	margin-top: 120px;

	@media (max-width: 680px) {
		margin-top: 32px;
	}
`

export const InfoPartner = styled.div`
	display: flex;
	align-items: center;
	gap: 54px;

	@media (max-width: 680px) {
		gap: 7px;
	}
`

export const SubTitleContainer = styled.div`
	overflow: hidden;
`

export const WrapperPartner = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 50px;
	margin-top: 32px;

	@media (max-width: 680px) {
		margin-top: 20px;
		justify-content: center;
		gap: 32px;
	}
`

export const SubTitle = styled.h2`
	font-size: 38px;
	font-style: normal;
	font-weight: 700;
	line-height: 39.2px;
	color: ${theme.colors.gray4};

	@media (max-width: 776px) {
		text-align: start;
		font-size: 32px;
		line-height: 50px;
	}
`

export const RightsBox = styled.div`
	display: flex;
	width: 100%;
	min-height: 55px;
	z-index: 20;
	position: sticky;

	background-color: ${theme.colors.primary2};
`

export const RightsContainer = styled(Container)`
	display: flex;
	align-items: center;
	justify-content: center;
	text-align: center;
	font-feature-settings: 'clig' off, 'liga' off;
	font-size: 14px;
	font-style: normal;
	font-weight: 400;
	line-height: normal;
	color: ${theme.colors.secondary};
`
