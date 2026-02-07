'use client'

import styled from 'styled-components'

import { Button, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 181px;

	min-height: calc(100vh - 265px);

	@media (max-width: 960px) {
		padding-bottom: 72px;
	}
`
export const Container = styled.div`
	width: 90%;

	max-width: 1312px;
	margin: 0 auto;

	@media (max-width: 960px) {
		width: 90%;
	}
`

export const WrapperInfos = styled.div`
	display: flex;
	background: #ffffff;
	width: 100%;
	height: 176px;

	flex-direction: column;

	padding: 35px 32px;

	@media (max-width: 680px) {
		padding: 16px;
	}
`

export const StatusInfoBox = styled.div`
	display: flex;
	width: 100%;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	margin-bottom: 26px;
`

export const Title = styled(Typography.Subtitle)`
	color: ${theme.colors.primary5};
	padding-top: 32px;
	margin-bottom: 32px;

	@media (max-width: 680px) {
		font-size: 20px;
		line-height: 26px;
	}
`
export const TitleGreen = styled(Typography.Subtitle)`
	color: ${theme.colors.green3};
	font-size: 24px;
	font-style: normal;
	font-weight: 600;
	line-height: 32px;

	@media (max-width: 680px) {
		font-size: 20px;
		line-height: 44px;
	}
`

export const Text = styled(Typography.Body)`
	color: ${theme.colors.primary2};
	display: flex;

	max-width: 542px;
	text-align: center;

	margin-top: 14px;

	@media (max-width: 680px) {
		display: none;
	}
`
export const TextMobile = styled(Typography.Body)`
	display: none;

	@media (max-width: 680px) {
		color: ${theme.colors.primary2};

		text-align: center;
		display: flex;
		margin-top: 14px;
	}
`

export const ButtonDetails = styled(Button)`
	border: 1px solid #262120;
	background: #ffffff;

	color: ${theme.colors.primary5};

	font-weight: 500;
	font-size: 20px;
	line-height: 19px;

	padding: 15.25px 18px;

	max-width: 289px;
	width: 289px;

	&:hover {
		background: #f1f1f1;
	}

	@media (max-width: 680px) {
		width: 100%;
	}
`

export const Divider = styled.hr`
	display: none;

	@media (max-width: 680px) {
		display: block;

		margin-top: 16px;
		margin-bottom: 16px;

		border: none;
		border-top: 1px solid ${theme.colors.primary9};
		margin: 1px;
	}
`
export const KeepBuyingContainer = styled.div`
	width: 100%;
	margin-top: 32px;

	h6 {
		font-size: 18px;
		font-style: normal;
		font-weight: 500;
		line-height: 24px;

		color: ${theme.colors.secondary40};
	}
`

export const KeepBuying = styled.div`
	padding: 24px 32px;
	border-radius: 8px;
	background: #fff;

	@media (max-width: 680px) {
		padding: 16px 20px;
	}
`
export const WrapperKeepBuyingCards = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	gap: 24px;
	margin-top: 24px;

	width: 100%;
`
