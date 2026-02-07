'use client'

import styled from 'styled-components'

import { Button, Container, Icon, Typography } from '@/components/atoms'
import { theme } from '@/styles/theme'

export const StyledSection = styled.section`
	background: #f5f5f5;

	padding-bottom: 142px;

	min-height: calc(100vh - 265px);

	@media (max-width: 960px) {
		padding-bottom: 72px;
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
	color: #e14551;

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

	margin-top: 65px;
	margin-bottom: 42px;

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
		margin-top: 16px;
		margin-bottom: 16px;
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
