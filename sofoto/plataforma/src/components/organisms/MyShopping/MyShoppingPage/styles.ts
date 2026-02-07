'use client'

import styled, { keyframes } from 'styled-components'
import Image from 'next/image'

import { Button, Container, Icon, Input, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 142px;
	padding-top: 11px;

	min-height: calc(100vh - 265px);

	@media (max-width: 960px) {
		padding-bottom: 72px;
		padding-top: 20px;
	}
`

export const WrapperInfos = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;

	flex-direction: column;

	padding: 20px 0;

	border-radius: 8px;

	margin-bottom: 32px;

	@media (max-width: 680px) {
		padding: 16px 0;
		margin-bottom: 32px;
	}
`

export const ContainerSearch = styled.div`
	display: flex;
	flex-direction: row;
	justify-content: space-between;
	gap: 32px;

	margin-bottom: 33px;

	@media (max-width: 990px) {
		flex-direction: column-reverse;
		gap: 24px;
		margin-bottom: 16px;
	}
`

export const Search = styled.div`
	width: 100%;
	max-width: 423px;

	@media (max-width: 990px) {
		max-width: 100%;
	}
`
export const InputSearch = styled(Input)`
	height: 60px;
	max-width: 423px;

	@media (max-width: 990px) {
		max-width: 100%;
	}
`

export const Title = styled(Typography.Subtitle)`
	color: ${theme.colors.primary5};
	font-size: 24px;
	font-style: normal;
	font-weight: 600;
	line-height: 32px;
	padding-top: 32px;
	margin-bottom: 33px;

	@media (max-width: 680px) {
		font-size: 20px;
		line-height: 26px;
	}
`

export const CardHeader = styled.div`
	display: flex;
	justify-content: space-between;
	margin-bottom: 21px;
	padding: 0 25px;

	h2 {
		font-size: 16px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;
		color: ${theme.colors.primary16};
	}

	h3 {
		text-align: right;
		font-size: 16px;
		font-style: normal;
		font-weight: 400;
		line-height: 26px;
		color: ${theme.colors.secondary40};

		span {
			font-size: 16px;
			font-style: normal;
			font-weight: 700;
			line-height: 20px;
			color: ${theme.colors.primary16};
		}
	}

	@media (max-width: 620px) {
		flex-direction: column;
		align-items: flex-start;
		gap: 8px;
		padding: 0 16px;
		margin-bottom: 20px;
	}
`

export const Divider = styled.hr`
	display: block;

	border: none;
	border-top: 1px solid ${theme.colors.secondary7};
	margin: 1px;

	@media (max-width: 680px) {
		display: block;

		border: none;
		border-top: 1px solid ${theme.colors.secondary7};
		margin: 1px;
	}
`

export const CardItems = styled.div`
	display: flex;
	margin-bottom: 49px;
	margin-top: 32px;
	padding: 0 25px;

	@media (max-width: 620px) {
		padding: 0 16px;
		margin-bottom: 16px;
	}
`

export const CardItemsPhisical = styled.div`
	display: flex;
	flex-direction: column;
	gap: 20px;
`

export const InfoItemContainer = styled.div`
	display: flex;
	gap: 31px;

	@media (max-width: 620px) {
		gap: 8px;
	}
`

export const ImageUnit = styled.img`
	width: 99px;
	height: 101px;
	border-radius: 8px;
	object-fit: cover;
	object-position: 50% 0%;

	@media (max-width: 620px) {
		width: 94px;
		height: 91px;
	}
`

export const ContainerInfoOrder = styled.div`
	display: flex;
	gap: 16px;

	h2 {
		span {
			font-weight: bold;
		}
	}

	@media (max-width: 620px) {
		gap: 8px;
	}
`

export const WrapperDescription = styled.div`
	display: flex;
	flex-direction: column;
	gap: 9px;

	@media (max-width: 620px) {
		gap: 8px;
	}
`

export const ContainerStatus = styled.div`
	margin: 0px auto;
`

export const WrapperButtons = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	flex-direction: column;
	margin-left: auto;
	gap: 20px;
	width: 100%;
	max-width: 272px;

	a {
		width: 100%;
		display: contents;
	}

	button {
		max-width: 260px;
	}

	@media (max-width: 990px) {
		display: none;
	}
`
export const WrapperButtonsMobile = styled.div`
	display: none;
	@media (max-width: 990px) {
		margin-top: 16px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 20px;
		padding-left: 12px;
		padding-right: 12px;
		width: 100%;
		place-self: center;

		margin-bottom: 32px;
	}
`

export const TextDescription = styled(Typography.Body)`
	color: ${theme.colors.primary16};
	font-size: 16px;
	font-style: normal;
	font-weight: 400;
	line-height: 21px;

	span {
		font-size: 16px;
		font-style: normal;
		font-weight: 700;
		line-height: 20px;
		color: ${theme.colors.primary5};
	}

	@media (max-width: 620px) {
		font-size: 16px;
		line-height: 20px;
	}
`

export const TagStatus = styled(Typography.Body)`
	color: ${theme.colors.green2};
	background: rgba(39, 174, 96, 0.12);
	border-radius: 100px;

	display: flex;
	gap: 12px;

	padding: 5px 10px;
	width: fit-content;

	font-weight: 700;
	font-size: 16px;
	line-height: 20px;

	@media (max-width: 690px) {
		display: none;
	}
`

export const TrackingContainer = styled.div`
	width: 155px;
	height: 46px;

	p {
		font-size: 16px;
		font-style: normal;
		font-weight: 400;
		line-height: 21px;
		text-align: center;
	}
`

export const BoxTitleTag = styled.div`
	display: flex;
	gap: 33px;
	flex-direction: row;

	@media (max-width: 690px) {
		flex-direction: column;
		gap: 10px;
	}
`

export const ProblemsLink = styled.button`
	color: ${theme.colors.primary18};
	font-weight: 400;
	font-size: 16px;
	line-height: 19px;
	border: none;
	background: none;
	cursor: pointer;

	text-decoration: underline;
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
const spin = keyframes`
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
`

export const Spinner = styled.div`
	border: 2px solid #f3f3f3;
	border-top: 2px solid #4caf50;
	border-radius: 50%;
	width: 16px;
	height: 16px;
	animation: ${spin} 0.8s linear infinite;
`
