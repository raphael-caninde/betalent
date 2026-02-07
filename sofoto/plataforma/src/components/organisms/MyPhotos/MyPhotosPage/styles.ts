'use client'

import styled from 'styled-components'

import { Button, Icon, Typography } from '@/components/atoms'
import Image from 'next/image'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 142px;

	min-height: calc(100vh - 265px);

	@media (max-width: 960px) {
		padding-bottom: 72px;
	}
`

export const Card = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	flex-direction: column;
	justify-content: center;
	align-items: center;

	border: 1px solid #dfdede;
	border-radius: 20px;

	max-width: 309px;
	height: fit-content;

	@media (max-width: 680px) {
		max-width: none;
	}
`

export const ImageUnit = styled.img`
	border-top-right-radius: 20px;
	border-top-left-radius: 20px;
	height: auto;
	width: 100%;
`

export const Box = styled.div`
	display: flex;
	width: 100%;
	flex-direction: column;
	padding: 16px;
`
export const BoxDescription = styled.div`
	display: flex;
	justify-content: space-between;
	width: 100%;
	margin-bottom: 16px;
`

export const Text = styled(Typography.Body)`
	font-weight: 600;
	font-size: 24px;
	line-height: 32px;
	color: ${theme.colors.primary};
`

export const IdDescription = styled(Typography.Body)`
	color: ${theme.colors.primary8};
	background: #ededed;
	border-radius: 100px;

	display: flex;
	flex-direction: column;
	justify-content: center;
	gap: 6px;

	padding: 10px;
	height: 30px;
	width: fit-content;

	font-weight: 400;
	font-size: 12px;
	line-height: 21px;

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
	}
`

export const LinkDownload = styled.a`
	width: 100%;
`

export const WrapperEmpyt = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;

	flex-direction: column;
	justify-content: center;
	align-items: center;
	text-align: center;

	padding: 54px 32px 111px;

	border-radius: 20px;

	@media (max-width: 1100px) {
		max-width: none;
		padding: 54px 32px;
	}

	@media (max-width: 620px) {
		padding: 54px 20px 22px;
	}

	div {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		width: 100%;
		max-width: 600px;
		margin-top: 46px;
	}

	p {
		font-weight: 700;
		font-size: 20px;
		line-height: 26px;
		color: #272727;
		padding-bottom: 16px;
	}
	span {
		font-weight: 500;
		font-size: 20px;
		line-height: 26px;
		color: #272727;
	}
`
export const WrapperInfos = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;

	flex-direction: column;

	padding: 35px 32px;

	border-radius: 20px;

	margin-bottom: 32px;

	@media (max-width: 680px) {
		padding: 16px;
		margin-bottom: 32px;
	}
`
export const LinkReturn = styled.button`
	display: flex;
	align-items: center;
	gap: 4px;

	padding-top: 38px;
	margin-bottom: 36px;

	font-weight: 700;
	font-size: 16px;
	line-height: 20px;
	border: none;
	background: transparent;
	color: ${theme.colors.primary5};

	cursor: pointer;

	@media (max-width: 680px) {
		margin-bottom: 20px;
	}
`
export const ArrowLeft = styled(Icon)`
	transform: rotate(90deg);
`
export const ContainePhoto = styled.div`
	width: 100%;
	max-width: 1313px;
	padding: 14px 32px 41px;

	border-radius: 8px;
	background: ${theme.colors.secondary};

	@media (max-width: 680px) {
		padding: 0px 0px 20px;
	}
`

export const InfoPhoto = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 25px;

	@media (max-width: 680px) {
		flex-direction: column;
		gap: 14px;
		padding: 8px 8px 0px;
	}
`

export const DatePhoto = styled.time`
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;
	color: ${theme.colors.primary16};

	strong {
		font-size: 20px;
		font-weight: 700;
		line-height: 26px;
	}
`

export const OrderPhoto = styled.h4`
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;
	color: ${theme.colors.primary16};

	strong {
		font-weight: 700;
		line-height: 20px;
	}
`

export const Grid = styled.div`
	display: grid;
	grid-template-columns: minmax(auto, 671px) 1fr;
	gap: 45px;

	@media (max-width: 960px) {
		grid-template-columns: 1fr;
		gap: 24px;
	}
`

export const BoxImage = styled.div`
  display: flex;
  justify-content: center;  
	height: auto;
	max-width: 896px;
	position: relative;

	filter: drop-shadow(0px 1px 5px rgba(0, 0, 0, 0.24));
	border-radius: 8px;

	@media (max-width: 960px) {
		margin-right: 0px;

		border-radius: 20px;
	}
	@media (max-width: 680px) {
		margin-right: 0px;
	}
`

export const ImageStyled = styled.img`
	width: auto;
	height: auto;
	object-fit: cover;
	max-height: 439px;
	max-width: 100%;
	border-radius: 8px;
	box-shadow: 0px 1px 5px 0px rgba(0, 0, 0, 0.24);

	@media (max-width: 960px) {
		border-radius: 8px 8px 0px 0px;
		box-shadow: none;
	}

	@media (max-width: 680px) {
		max-height: max-content;
	}
`

export const ButtonWrapper = styled.div`
	width: 105%;
	display: flex;
	justify-content: space-between;
	gap: 20px;

	position: absolute;
	left: -18px;
	top: 50%;

	@media (max-width: 960px) {
		height: 57px;

		width: 100%;
		left: 0px;
		bottom: 0px;
		top: auto;

		background: ${theme.colors.neutral40};
	}
`

export const PrevButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: ${theme.colors.secondary5};

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		color: ${theme.colors.gray2};
	}

	@media (max-width: 960px) {
		background: ${theme.colors.neutral40};
	}
`
export const NextButton = styled.button`
	all: unset;
	width: 52px;
	height: 52px;
	border-radius: 100px;
	background: ${theme.colors.secondary5};

	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	svg {
		transform: rotate(180deg);
		color: ${theme.colors.gray2};
	}

	@media (max-width: 960px) {
		background: ${theme.colors.neutral40};
	}
`
export const ImageList = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 20px;
	margin-top: 52px;

	img {
		width: auto;
		max-width: 118px;
		height: 112px;
		object-fit: cover;
		border-radius: 8px;

		cursor: pointer;
	}

	@media (max-width: 680px) {
		gap: 8px;
		margin: 0px 13px;
		margin-top: 16px;

		img {
			width: 55px;
			height: 55px;
		}
	}
`
export const BannerContainer = styled.div`
	@media (max-width: 960px) {
		margin: 0px 13px;
	}
`

export const ButtonDownload = styled(Button)`
	height: 59px;
	margin-top: 80px;

	@media (max-width: 960px) {
		display: none;
	}
`
export const ButtonDownloadMobile = styled.button`
	position: absolute;
	bottom: 4px;
	left: 50%;
	transform: translateX(-50%);

	display: none;
	width: 146px;
	height: 48px;
	justify-content: center;
	align-items: center;
	gap: 16px;
	border: none;
	background: transparent;
	cursor: pointer;

	font-size: 20px;
	font-style: normal;
	font-weight: 500;
	line-height: 19.2px;
	color: ${theme.colors.primary5};

	@media (max-width: 960px) {
		display: flex;
	}
`
